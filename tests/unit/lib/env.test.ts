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

  it('accepts the contact sender and the mock endpoints', () => {
    const contact = {
      CONTACT_FROM_EMAIL: 'Site <site@example.dev>',
      RESEND_BASE_URL: 'http://localhost:3102/resend',
      TURNSTILE_VERIFY_URL: 'http://localhost:3102/siteverify',
    }
    expect(parseEnv(contact)).toEqual(contact)
    expect(() => parseEnv({ RESEND_BASE_URL: 'nope' })).toThrow(
      /RESEND_BASE_URL/,
    )
    expect(() => parseEnv({ TURNSTILE_VERIFY_URL: 'nope' })).toThrow(
      /TURNSTILE_VERIFY_URL/,
    )
  })

  it('reads the Upstash variables from the Vercel integration names', () => {
    const upstash = {
      UPSTASH_REDIS_REST_URL: 'https://upstash.example.dev',
      UPSTASH_REDIS_REST_TOKEN: 'upstash-token',
    }
    expect(
      parseEnv({
        KV_REST_API_URL: 'https://upstash.example.dev',
        KV_REST_API_TOKEN: 'upstash-token',
      }),
    ).toMatchObject(upstash)
    expect(
      parseEnv({
        ...upstash,
        KV_REST_API_URL: 'https://kv.example.dev',
        KV_REST_API_TOKEN: 'kv-token',
      }),
    ).toMatchObject(upstash)
    expect(
      parseEnv({
        UPSTASH_REDIS_REST_URL: '',
        KV_REST_API_URL: 'https://kv.example.dev',
      }),
    ).toMatchObject({ UPSTASH_REDIS_REST_URL: 'https://kv.example.dev' })
  })

  it('accepts the Sentry DSN and rejects a malformed one', () => {
    const sentry = { SENTRY_DSN: 'https://key@o1.ingest.sentry.io/2' }
    expect(parseEnv(sentry)).toEqual(sentry)
    expect(() => parseEnv({ SENTRY_DSN: 'nope' })).toThrow(/SENTRY_DSN/)
  })

  it('rejects malformed values', () => {
    expect(() => parseEnv({ UPSTASH_REDIS_REST_URL: 'not-a-url' })).toThrow(
      /UPSTASH_REDIS_REST_URL/,
    )
  })
})
