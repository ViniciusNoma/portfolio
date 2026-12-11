import { describe, expect, it } from 'vitest'

import { parseEnv } from '@/lib/env'

describe('parseEnv', () => {
  it('treats empty values as unset', () => {
    expect(parseEnv({ GITHUB_TOKEN: '', CONTACT_TO_EMAIL: '' })).toEqual({})
  })

  it('accepts a GitHub GraphQL endpoint', () => {
    expect(
      parseEnv({ GITHUB_GRAPHQL_URL: 'http://localhost:3101/graphql' }),
    ).toEqual({ GITHUB_GRAPHQL_URL: 'http://localhost:3101/graphql' })
    expect(() => parseEnv({ GITHUB_GRAPHQL_URL: 'nope' })).toThrow(
      /GITHUB_GRAPHQL_URL/,
    )
  })

  it('rejects malformed values', () => {
    expect(() => parseEnv({ UPSTASH_REDIS_REST_URL: 'not-a-url' })).toThrow(
      /UPSTASH_REDIS_REST_URL/,
    )
  })
})
