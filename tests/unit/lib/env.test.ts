import { describe, expect, it } from 'vitest'

import { parseEnv } from '@/lib/env'

describe('parseEnv', () => {
  it('treats empty values as unset', () => {
    expect(parseEnv({ GITHUB_TOKEN: '', CONTACT_TO_EMAIL: '' })).toEqual({})
  })

  it('rejects malformed values', () => {
    expect(() => parseEnv({ UPSTASH_REDIS_REST_URL: 'not-a-url' })).toThrow(
      /UPSTASH_REDIS_REST_URL/,
    )
  })
})
