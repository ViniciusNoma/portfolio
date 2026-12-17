import { describe, expect, it } from 'vitest'

import type { ProjectExtra } from '@/content/projects'
import {
  parsePinnedRepositories,
  pinnedRepositoriesQuery,
  toProjectCards,
} from '@/sections/projects/pinned-repositories'

import fixture from '../../../support/github-pinned.json' with { type: 'json' }

const repositories = () => parsePinnedRepositories(fixture)
const byName = (name: string) => repositories().find((r) => r.name === name)!

describe('pinnedRepositoriesQuery', () => {
  it('asks for up to 6 pinned repositories and all their topics', () => {
    expect(pinnedRepositoriesQuery).toContain(
      'pinnedItems(first: 6, types: REPOSITORY)',
    )
    expect(pinnedRepositoriesQuery).toContain('repositoryTopics(first: 20)')
  })
})

describe('parsePinnedRepositories', () => {
  it('keeps the profile order', () => {
    expect(repositories().map((r) => r.name)).toEqual([
      'sample-go-api',
      'sample-web-app',
      'sample-without-description',
      'sample-with-a-rather-long-repository-name-for-wrapping',
      'go-s3-upload-api',
    ])
  })

  it('maps a complete repository', () => {
    expect(byName('sample-go-api')).toEqual({
      name: 'sample-go-api',
      description: 'Sample Go API used by the tests.',
      url: 'https://github.com/ViniciusNoma/sample-go-api',
      demoUrl: 'https://sample-go-api.example.com/',
      stars: 3,
      language: { name: 'Go', color: '#00ADD8' },
      topics: [
        'rest-api',
        's3',
        'tdd',
        'clean-architecture',
        'openapi',
        'testcontainers',
      ],
      imageUrl:
        'https://repository-images.githubusercontent.com/1/sample-go-api',
    })
  })

  it('drops the topics that only repeat the language', () => {
    expect(byName('sample-go-api')!.topics).not.toContain('go')
    expect(byName('go-s3-upload-api')!.topics).not.toContain('go')
    expect(byName('go-s3-upload-api')!.topics).not.toContain('golang')
    expect(byName('sample-web-app')!.topics).toEqual(['nextjs'])
    expect(
      byName('sample-with-a-rather-long-repository-name-for-wrapping')!.topics,
    ).toEqual(['cli'])
  })

  it('hides zero stars, an empty homepage and the automatic image', () => {
    expect(byName('sample-web-app')).toMatchObject({
      stars: null,
      demoUrl: null,
      imageUrl: null,
    })
  })

  it('accepts a repository without description, language or topics', () => {
    expect(byName('sample-without-description')).toMatchObject({
      description: null,
      language: null,
      topics: [],
      demoUrl: null,
    })
  })

  it('drops unsafe URLs, images from other hosts and invalid colours', () => {
    expect(
      byName('sample-with-a-rather-long-repository-name-for-wrapping'),
    ).toMatchObject({
      demoUrl: null,
      imageUrl: null,
      language: { name: 'Shell', color: null },
    })
  })

  it('keeps at most 6 repositories', () => {
    const nodes = fixture.data.user.pinnedItems.nodes
    const many = {
      data: { user: { pinnedItems: { nodes: [...nodes, ...nodes] } } },
    }
    expect(parsePinnedRepositories(many)).toHaveLength(6)
  })

  it('returns no repositories when none is pinned', () => {
    expect(
      parsePinnedRepositories({
        data: { user: { pinnedItems: { nodes: [] } } },
      }),
    ).toEqual([])
  })

  it('throws on GraphQL errors, a missing user or an unexpected shape', () => {
    expect(() =>
      parsePinnedRepositories({
        data: null,
        errors: [{ message: 'Bad credentials' }],
      }),
    ).toThrow(/Bad credentials/)
    expect(() => parsePinnedRepositories({ data: { user: null } })).toThrow(
      /user not found/,
    )
    expect(() => parsePinnedRepositories({ message: 'Not Found' })).toThrow()
    expect(() => parsePinnedRepositories('oops')).toThrow()
  })
})

describe('toProjectCards', () => {
  const extras: Record<string, ProjectExtra> = {
    'sample-go-api': {
      description: {
        pt: 'Descrição em português.',
        en: 'English description.',
      },
      problemSolution: {
        problem: { pt: 'Problema.', en: 'Problem.' },
        solution: { pt: 'Solução.', en: 'Solution.' },
      },
      highlight: { value: '400 ms', label: { pt: 'rótulo', en: 'label' } },
      links: [
        { kind: 'openapi', url: 'https://example.com/openapi.yaml' },
        { kind: 'run', url: 'https://example.com/readme' },
      ],
    },
    'go-s3-upload-api': {
      description: { pt: 'Só descrição.', en: 'Description only.' },
    },
  }

  it('uses the extra content in the requested language', () => {
    const [pt] = toProjectCards(repositories(), extras, 'pt')
    const [en] = toProjectCards(repositories(), extras, 'en')
    expect(pt).toMatchObject({
      description: 'Descrição em português.',
      problemSolution: { problem: 'Problema.', solution: 'Solução.' },
      highlight: { value: '400 ms', label: 'rótulo' },
    })
    expect(en).toMatchObject({
      description: 'English description.',
      problemSolution: { problem: 'Problem.', solution: 'Solution.' },
      highlight: { value: '400 ms', label: 'label' },
    })
  })

  it.each(['pt', 'en'] as const)('%s: keeps the links in order', (lang) => {
    const [card] = toProjectCards(repositories(), extras, lang)
    expect(card!.links).toEqual([
      { kind: 'openapi', url: 'https://example.com/openapi.yaml' },
      { kind: 'run', url: 'https://example.com/readme' },
    ])
  })

  it('leaves out the parts an entry does not have', () => {
    const docs = toProjectCards(repositories(), extras, 'en').at(-1)
    expect(docs).toMatchObject({
      name: 'go-s3-upload-api',
      description: 'Description only.',
      problemSolution: null,
      highlight: null,
      links: [],
    })
  })

  it.each(['pt', 'en'] as const)(
    '%s: a repository without an entry keeps its GitHub data',
    (lang) => {
      const [, webApp, noDescription] = toProjectCards(
        repositories(),
        extras,
        lang,
      )
      expect(webApp).toEqual({
        ...byName('sample-web-app'),
        problemSolution: null,
        highlight: null,
        links: [],
      })
      expect(noDescription!.description).toBeNull()
    },
  )

  it('shows at most 5 topics, in GitHub order, for a repository without chosen topics', () => {
    const [goApi] = toProjectCards(repositories(), extras, 'en')
    expect(goApi!.topics).toEqual([
      'rest-api',
      's3',
      'tdd',
      'clean-architecture',
      'openapi',
    ])
  })

  it('shows the chosen topics first, skipping the ones GitHub does not have', () => {
    const chosen: Record<string, ProjectExtra> = {
      'go-s3-upload-api': {
        ...extras['go-s3-upload-api']!,
        topics: ['idempotency', 'not-on-github', 'concurrency'],
      },
    }
    const card = toProjectCards(repositories(), chosen, 'en').at(-1)
    expect(card!.topics).toEqual([
      'idempotency',
      'concurrency',
      'aws-s3',
      'clean-architecture',
      'docker',
    ])
  })

  it('ignores inherited object keys as repository names', () => {
    const repo = { ...byName('sample-web-app'), name: 'constructor' }
    expect(toProjectCards([repo], {}, 'en')[0]!.description).toBe(
      repo.description,
    )
  })
})
