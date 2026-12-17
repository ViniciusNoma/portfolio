import { z } from 'zod'

import type { Locale } from '@/app/[lang]/dictionaries'
import type { ProjectExtra, ProjectLink } from '@/content/projects'

/**
 * GitHub shows at most 6 pinned items and allows at most 20 topics per repository; a card
 * shows at most 5 topics.
 */
export const maxPinned = 6
export const maxRepositoryTopics = 20
export const maxTopics = 5

/**
 * Custom social preview images are served from this host. GitHub's automatic preview
 * (`opengraph.githubassets.com`) is never shown. Keep in sync with `next.config.ts`.
 */
export const customImageHost = 'repository-images.githubusercontent.com'

export const pinnedRepositoriesQuery = `
  query PinnedRepositories($login: String!) {
    user(login: $login) {
      pinnedItems(first: ${maxPinned}, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            description
            url
            homepageUrl
            stargazerCount
            usesCustomOpenGraphImage
            openGraphImageUrl
            primaryLanguage { name color }
            repositoryTopics(first: ${maxRepositoryTopics}) { nodes { topic { name } } }
          }
        }
      }
    }
  }
`

const repositorySchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  url: z.url(),
  homepageUrl: z.string().nullable(),
  stargazerCount: z.number().int().nonnegative(),
  usesCustomOpenGraphImage: z.boolean(),
  openGraphImageUrl: z.string(),
  primaryLanguage: z
    .object({ name: z.string(), color: z.string().nullable() })
    .nullable(),
  repositoryTopics: z.object({
    nodes: z.array(z.object({ topic: z.object({ name: z.string() }) })),
  }),
})

const responseSchema = z.object({
  data: z
    .object({
      user: z
        .object({
          pinnedItems: z.object({ nodes: z.array(repositorySchema) }),
        })
        .nullable(),
    })
    .nullable()
    .optional(),
  errors: z.array(z.object({ message: z.string() })).optional(),
})

/** A pinned repository, as the cards need it. */
export type PinnedRepository = {
  name: string
  description: string | null
  url: string
  /** Shown as the Demo button. Only `http(s)` URLs. */
  demoUrl: string | null
  /** `null` when the repository has no stars, so the card hides the count. */
  stars: number | null
  language: { name: string; color: string | null } | null
  /** Every topic, in GitHub's order, without the ones that only repeat the language. */
  topics: string[]
  /** Only a custom social preview image. */
  imageUrl: string | null
}

function httpUrl(value: string | null): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null
  } catch {
    return null
  }
}

/** Topics that name a language; the card already shows the language. */
const languageTopics: Readonly<Record<string, readonly string[]>> = {
  go: ['go', 'golang'],
}

function repeatsLanguage(topic: string, language: string | undefined) {
  if (!language) return false
  const name = language.toLowerCase()
  return (languageTopics[name] ?? [name]).includes(topic)
}

function customImage(uses: boolean, value: string): string | null {
  const url = uses ? httpUrl(value) : null
  return url && new URL(url).hostname === customImageHost ? url : null
}

/**
 * Turns a GitHub GraphQL response into pinned repositories, in profile order. Throws when
 * the response has errors or no user, so the caller decides what an error means.
 */
export function parsePinnedRepositories(json: unknown): PinnedRepository[] {
  const response = responseSchema.parse(json)
  if (response.errors?.length) {
    throw new Error(
      `GitHub GraphQL errors: ${response.errors.map((e) => e.message).join('; ')}`,
    )
  }
  const user = response.data?.user
  if (!user) throw new Error('GitHub GraphQL: user not found')

  return user.pinnedItems.nodes.slice(0, maxPinned).map((repo) => ({
    name: repo.name,
    description: repo.description?.trim() || null,
    url: repo.url,
    demoUrl: httpUrl(repo.homepageUrl),
    stars: repo.stargazerCount > 0 ? repo.stargazerCount : null,
    language: repo.primaryLanguage && {
      name: repo.primaryLanguage.name,
      // Only a plain hex colour reaches the inline style.
      color: /^#[0-9a-f]{6}$/i.test(repo.primaryLanguage.color ?? '')
        ? repo.primaryLanguage.color
        : null,
    },
    topics: repo.repositoryTopics.nodes
      .map((node) => node.topic.name)
      .filter((topic) => !repeatsLanguage(topic, repo.primaryLanguage?.name)),
    imageUrl: customImage(
      repo.usesCustomOpenGraphImage,
      repo.openGraphImageUrl,
    ),
  }))
}

/** What one project card shows, in one language. */
export type ProjectCard = Omit<PinnedRepository, 'description'> & {
  description: string | null
  problemSolution: { problem: string; solution: string } | null
  highlight: { value: string; label: string } | null
  /** Empty when the entry has no links, so the card hides the list. */
  links: readonly ProjectLink[]
}

/**
 * The topics a card shows: the entry's chosen topics that the repository has, in the
 * entry's order, then the others in GitHub's order, up to `maxTopics`.
 */
function cardTopics(topics: string[], chosen: readonly string[] = []) {
  const first = chosen.filter((topic) => topics.includes(topic))
  const rest = topics.filter((topic) => !first.includes(topic))
  return [...first, ...rest].slice(0, maxTopics)
}

/** Adds the local extra content of each repository, in the given language. */
export function toProjectCards(
  repositories: PinnedRepository[],
  extras: Readonly<Record<string, ProjectExtra>>,
  lang: Locale,
): ProjectCard[] {
  return repositories.map((repo) => {
    const extra = Object.hasOwn(extras, repo.name) ? extras[repo.name] : null
    return {
      ...repo,
      description: extra?.description[lang] ?? repo.description,
      topics: cardTopics(repo.topics, extra?.topics),
      problemSolution: extra?.problemSolution
        ? {
            problem: extra.problemSolution.problem[lang],
            solution: extra.problemSolution.solution[lang],
          }
        : null,
      highlight: extra?.highlight
        ? { value: extra.highlight.value, label: extra.highlight.label[lang] }
        : null,
      links: extra?.links ?? [],
    }
  })
}
