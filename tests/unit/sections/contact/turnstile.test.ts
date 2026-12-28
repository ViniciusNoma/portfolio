import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { verifyTurnstile } from '@/sections/contact/turnstile'

const endpoint = 'http://verify.test/siteverify'

function fakeFetch(body: unknown, status = 200) {
  return vi.fn<typeof fetch>(
    async () => new Response(JSON.stringify(body), { status }),
  )
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

describe('verifyTurnstile', () => {
  it('posts the secret, token and IP to siteverify', async () => {
    const fetch = fakeFetch({ success: true })
    expect(
      await verifyTurnstile('token', '203.0.113.7', {
        secret: 'secret',
        endpoint,
        fetch,
      }),
    ).toBe(true)
    const [url, init] = fetch.mock.calls[0]!
    expect(url).toBe(endpoint)
    expect(init?.method).toBe('POST')
    expect(Object.fromEntries(init?.body as URLSearchParams)).toEqual({
      secret: 'secret',
      response: 'token',
      remoteip: '203.0.113.7',
    })
  })

  it('refuses a token Cloudflare rejects', async () => {
    const fetch = fakeFetch({
      success: false,
      'error-codes': ['invalid-input-response'],
    })
    expect(
      await verifyTurnstile('bad', undefined, {
        secret: 'secret',
        endpoint,
        fetch,
      }),
    ).toBe(false)
  })

  it('throws without the secret key, without calling Cloudflare', async () => {
    const fetch = fakeFetch({ success: true })
    await expect(
      verifyTurnstile('token', undefined, {
        secret: undefined,
        endpoint,
        fetch,
      }),
    ).rejects.toThrow(/TURNSTILE_SECRET_KEY/)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('throws when Cloudflare refuses the secret key', async () => {
    await expect(
      verifyTurnstile('token', undefined, {
        secret: 'wrong',
        endpoint,
        fetch: fakeFetch({
          success: false,
          'error-codes': ['invalid-input-secret'],
        }),
      }),
    ).rejects.toThrow(/TURNSTILE_SECRET_KEY/)
  })

  it('throws when siteverify answers with an HTTP error', async () => {
    await expect(
      verifyTurnstile('token', undefined, {
        secret: 'secret',
        endpoint,
        fetch: fakeFetch({}, 500),
      }),
    ).rejects.toThrow(/500/)
  })
})
