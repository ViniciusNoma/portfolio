import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { RateLimitResult } from '@/sections/contact/rate-limit'
import { submitContact, type ContactDeps } from '@/sections/contact/submit'

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'Hello, I would like to talk about a role.',
}

function form(fields: Record<string, string>) {
  const data = new FormData()
  for (const [name, value] of Object.entries(fields)) data.set(name, value)
  return data
}
const validForm = (extra: Record<string, string> = {}) =>
  form({ ...valid, website: '', 'cf-turnstile-response': 'token', ...extra })

/** Mocks that record the order in which the pipeline calls them. */
function deps(
  overrides: {
    verify?: () => Promise<boolean>
    limit?: () => Promise<RateLimitResult>
    send?: () => Promise<void>
    limitOff?: boolean
  } = {},
) {
  const calls: string[] = []
  const verifyTurnstile = vi.fn(async () => {
    calls.push('turnstile')
    return overrides.verify ? overrides.verify() : true
  })
  const rateLimit = vi.fn(async () => {
    calls.push('limit')
    return overrides.limit ? overrides.limit() : ('ok' as const)
  })
  const sendEmail = vi.fn(async () => {
    calls.push('resend')
    if (overrides.send) await overrides.send()
  })
  const notifyError = vi.fn<ContactDeps['notifyError']>()
  const value: ContactDeps = {
    verifyTurnstile,
    rateLimit: overrides.limitOff ? null : rateLimit,
    sendEmail,
    notifyError,
  }
  return {
    calls,
    verifyTurnstile,
    rateLimit,
    sendEmail,
    notifyError,
    deps: value,
  }
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

describe('submitContact', () => {
  it('runs Turnstile, the limit and Resend, in that order, and succeeds', async () => {
    const mock = deps()
    expect(await submitContact(validForm(), '203.0.113.7', mock.deps)).toEqual({
      status: 'success',
    })
    expect(mock.calls).toEqual(['turnstile', 'limit', 'resend'])
    expect(mock.verifyTurnstile).toHaveBeenCalledWith('token', '203.0.113.7')
    expect(mock.rateLimit).toHaveBeenCalledWith('203.0.113.7')
    expect(mock.sendEmail).toHaveBeenCalledWith(valid)
  })

  it('1. honeypot: answers success and calls nothing', async () => {
    const mock = deps()
    expect(
      await submitContact(
        validForm({ website: 'https://spam.example' }),
        '203.0.113.7',
        mock.deps,
      ),
    ).toEqual({ status: 'success' })
    expect(mock.calls).toEqual([])
  })

  it('1. honeypot comes before validation', async () => {
    const mock = deps()
    expect(
      await submitContact(form({ website: 'x' }), undefined, mock.deps),
    ).toEqual({ status: 'success' })
    expect(mock.calls).toEqual([])
  })

  it('2. zod: invalid fields stop before Turnstile', async () => {
    const mock = deps()
    expect(
      await submitContact(
        validForm({ name: 'A', message: 'short' }),
        '203.0.113.7',
        mock.deps,
      ),
    ).toEqual({ status: 'invalid', invalid: ['name', 'message'] })
    expect(mock.calls).toEqual([])
  })

  it('3. Turnstile: a call without a token is refused', async () => {
    const mock = deps()
    const data = validForm()
    data.delete('cf-turnstile-response')
    expect(await submitContact(data, '203.0.113.7', mock.deps)).toEqual({
      status: 'verify-failed',
    })
    expect(mock.calls).toEqual([])
  })

  it('3. Turnstile: an invalid token is refused before the limit', async () => {
    const mock = deps({ verify: async () => false })
    expect(await submitContact(validForm(), '203.0.113.7', mock.deps)).toEqual({
      status: 'verify-failed',
    })
    expect(mock.calls).toEqual(['turnstile'])
  })

  it('3. Turnstile: a siteverify error refuses the message', async () => {
    const mock = deps({
      verify: async () => {
        throw new Error('network')
      },
    })
    expect(await submitContact(validForm(), '203.0.113.7', mock.deps)).toEqual({
      status: 'verify-failed',
    })
    expect(mock.calls).toEqual(['turnstile'])
    expect(console.error).toHaveBeenCalled()
  })

  it('4. limit: the 4th message of the hour from an IP is refused', async () => {
    const mock = deps({ limit: async () => 'ip-limit' })
    expect(await submitContact(validForm(), '203.0.113.7', mock.deps)).toEqual({
      status: 'rate-limited',
    })
    expect(mock.calls).toEqual(['turnstile', 'limit'])
  })

  it('4. limit: the daily cap looks like a send error', async () => {
    const mock = deps({ limit: async () => 'daily-cap' })
    expect(await submitContact(validForm(), '203.0.113.7', mock.deps)).toEqual({
      status: 'send-failed',
    })
    expect(mock.calls).toEqual(['turnstile', 'limit'])
  })

  it('4. limit: with Upstash down, the message is sent and the error logged', async () => {
    const mock = deps({
      limit: async () => {
        throw new Error('Upstash down')
      },
    })
    expect(await submitContact(validForm(), '203.0.113.7', mock.deps)).toEqual({
      status: 'success',
    })
    expect(mock.calls).toEqual(['turnstile', 'limit', 'resend'])
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('Rate limit'),
      expect.any(Error),
    )
  })

  it('4. limit: off without Upstash variables', async () => {
    const mock = deps({ limitOff: true })
    expect(await submitContact(validForm(), '203.0.113.7', mock.deps)).toEqual({
      status: 'success',
    })
    expect(mock.calls).toEqual(['turnstile', 'resend'])
  })

  it('4. limit: without an IP, the key is "unknown"', async () => {
    const mock = deps()
    await submitContact(validForm(), undefined, mock.deps)
    expect(mock.rateLimit).toHaveBeenCalledWith('unknown')
  })

  it('5. Resend: an error becomes a send error and is logged', async () => {
    const mock = deps({
      send: async () => {
        throw new Error('Resend down')
      },
    })
    expect(await submitContact(validForm(), '203.0.113.7', mock.deps)).toEqual({
      status: 'send-failed',
    })
    expect(mock.calls).toEqual(['turnstile', 'limit', 'resend'])
    expect(console.error).toHaveBeenCalled()
  })
})

describe('submitContact tells the owner', () => {
  const failure = new Error('down')
  const fail = async () => {
    throw failure
  }

  it.each([
    ['send-failed', { send: fail }, [failure]],
    ['turnstile-error', { verify: fail }, [failure]],
    ['rate-limit-unavailable', { limit: fail }, [failure]],
    ['daily-cap', { limit: async () => 'daily-cap' as const }, []],
  ])('%s', async (kind, overrides, error) => {
    const mock = deps(overrides)
    await submitContact(validForm(), '203.0.113.7', mock.deps)
    expect(mock.notifyError.mock.calls).toEqual([[kind, ...error]])
  })

  it.each([
    ['a sent message', validForm(), {}],
    ['a filled honeypot', validForm({ website: 'x' }), {}],
    ['invalid fields', validForm({ name: 'A' }), {}],
    ['a missing token', validForm({ 'cf-turnstile-response': '' }), {}],
    ['a refused token', validForm(), { verify: async () => false }],
    [
      'the per-IP limit',
      validForm(),
      { limit: async () => 'ip-limit' as const },
    ],
  ])('but not about %s', async (_case, data, overrides) => {
    const mock = deps(overrides)
    await submitContact(data, '203.0.113.7', mock.deps)
    expect(mock.notifyError).not.toHaveBeenCalled()
  })
})
