import 'server-only'

import { PHASE_PRODUCTION_BUILD } from 'next/constants'

import { githubLogin } from '@/content/site'
import { env } from '@/lib/env'

import {
  parsePinnedRepositories,
  pinnedRepositoriesQuery,
  type PinnedRepository,
} from './pinned-repositories'

/** Pinning or reordering on GitHub shows up within an hour (issue #8). */
export const revalidateSeconds = 3600

const defaultEndpoint = 'https://api.github.com/graphql'

type Options = {
  token?: string
  endpoint?: string
  /** `next build`: an error must not fail the build. */
  isBuild?: boolean
  fetch?: typeof fetch
}

/**
 * Fetches the pinned repositories at build time and on ISR revalidation, never in the
 * browser. Without a token, the section shows its empty state. On an API error, at build
 * time it logs the error and returns no repositories (empty state, the build passes); on
 * revalidation it throws, so Next.js keeps serving the last good page.
 */
export async function getPinnedRepositories({
  token = env.GITHUB_TOKEN,
  endpoint = env.GITHUB_GRAPHQL_URL ?? defaultEndpoint,
  isBuild = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD,
  fetch: fetchImpl = fetch,
}: Options = {}): Promise<PinnedRepository[]> {
  if (!token) {
    console.warn(
      '[projects] GITHUB_TOKEN is not set: the Projects section shows the GitHub link only.',
    )
    return []
  }

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: pinnedRepositoriesQuery,
        variables: { login: githubLogin },
      }),
      // POST with a token is only cached when asked to; /pt and /en share one response.
      cache: 'force-cache',
      next: { revalidate: revalidateSeconds },
    })
    if (!response.ok) {
      throw new Error(`GitHub GraphQL responded ${response.status}`)
    }
    return parsePinnedRepositories(await response.json())
  } catch (error) {
    if (!isBuild) throw error
    console.error(
      '[projects] Could not fetch the pinned repositories; showing the GitHub link only.',
      error instanceof Error ? error.message : error,
    )
    return []
  }
}
