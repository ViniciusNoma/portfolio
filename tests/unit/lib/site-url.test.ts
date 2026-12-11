import { describe, expect, it } from 'vitest'

import { parseEnv } from '@/lib/env'
import { resolveSiteUrl } from '@/lib/site-url'

describe('resolveSiteUrl', () => {
  it('prefers SITE_URL', () => {
    expect(
      resolveSiteUrl({
        SITE_URL: 'https://example.dev',
        VERCEL_PROJECT_PRODUCTION_URL: 'portfolio.vercel.app',
      }).href,
    ).toBe('https://example.dev/')
  })

  it('falls back to the Vercel production domain', () => {
    expect(
      resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'portfolio.vercel.app' })
        .href,
    ).toBe('https://portfolio.vercel.app/')
  })

  it('falls back to localhost on the current port', () => {
    expect(resolveSiteUrl({}, '3100').href).toBe('http://localhost:3100/')
    expect(resolveSiteUrl({}, undefined).href).toBe('http://localhost:3000/')
  })
})

describe('SITE_URL', () => {
  it('accepts only http and https URLs', () => {
    expect(parseEnv({ SITE_URL: 'https://example.dev' })).toEqual({
      SITE_URL: 'https://example.dev',
    })
    expect(() => parseEnv({ SITE_URL: 'example.dev' })).toThrow(/SITE_URL/)
    expect(() => parseEnv({ SITE_URL: 'ftp://example.dev' })).toThrow(
      /SITE_URL/,
    )
  })
})
