import { afterEach, describe, expect, it, vi } from 'vitest'

import { getPinnedRepositories } from '@/sections/projects/github'

import fixture from '../../../support/github-pinned.json' with { type: 'json' }

const token = 'test-token-value'

function respond(status: number, body: unknown) {
  return vi.fn<typeof fetch>(async () => Response.json(body, { status }))
}

afterEach(() => vi.restoreAllMocks())

describe('getPinnedRepositories', () => {
  it('posts the query with the token and returns the repositories', async () => {
    const fetchMock = respond(200, fixture)
    const repositories = await getPinnedRepositories({
      token,
      endpoint: 'https://api.test/graphql',
      fetch: fetchMock,
    })

    expect(repositories.map((r) => r.name)).toHaveLength(5)
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toBe('https://api.test/graphql')
    expect(init).toMatchObject({
      method: 'POST',
      headers: { Authorization: `bearer ${token}` },
      cache: 'force-cache',
      next: { revalidate: 3600 },
    })
    expect(JSON.parse(init!.body as string)).toMatchObject({
      variables: { login: 'ViniciusNoma' },
    })
  })

  it('uses the GitHub API by default', async () => {
    const fetchMock = respond(200, fixture)
    await getPinnedRepositories({ token, fetch: fetchMock })
    expect(fetchMock.mock.calls[0]![0]).toBe('https://api.github.com/graphql')
  })

  it('without a token, returns no repositories and does not call GitHub', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const fetchMock = respond(200, fixture)
    await expect(
      getPinnedRepositories({ token: undefined, fetch: fetchMock }),
    ).resolves.toEqual([])
    expect(fetchMock).not.toHaveBeenCalled()
  })

  const failures = [
    ['an invalid token', () => respond(401, { message: 'Bad credentials' })],
    ['a rate limit', () => respond(403, { message: 'rate limit exceeded' })],
    [
      'GraphQL errors',
      () => respond(200, { data: null, errors: [{ message: 'Bad' }] }),
    ],
    [
      'GitHub being down',
      () =>
        vi.fn<typeof fetch>(async () => {
          throw new TypeError('fetch failed')
        }),
    ],
  ] as const

  it.each(failures)(
    'at build time, %s logs the error and returns no repositories',
    async (_, makeFetch) => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {})
      await expect(
        getPinnedRepositories({ token, isBuild: true, fetch: makeFetch() }),
      ).resolves.toEqual([])
      expect(log).toHaveBeenCalledOnce()
      // The token never reaches the logs.
      expect(JSON.stringify(log.mock.calls)).not.toContain(token)
    },
  )

  it.each(failures)(
    'on revalidation, %s throws so the last good page stays',
    async (_, makeFetch) => {
      await expect(
        getPinnedRepositories({ token, isBuild: false, fetch: makeFetch() }),
      ).rejects.toThrow()
    },
  )
})
