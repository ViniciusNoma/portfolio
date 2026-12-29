import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { notifyError, type ErrorKind } from '@/sections/contact/notify-error'
import { submitContact } from '@/sections/contact/submit'

/** What Next.js would run after the response. */
let afterResponse: (() => Promise<void>)[] = []
vi.mock('next/server', () => ({
  after: (callback: () => Promise<void>) => afterResponse.push(callback),
}))
const respond = () => Promise.all(afterResponse.map((callback) => callback()))

// The real SDK sends to this local server, so the tests see everything that leaves.
let sentry: Server
let received: string[] = []
let answers = true
let dsn: string

beforeEach(async () => {
  afterResponse = []
  received = []
  answers = true
  vi.spyOn(console, 'error').mockImplementation(() => {})
  sentry = createServer(async (request, response) => {
    let body = ''
    for await (const chunk of request) body += chunk
    received.push(body)
    if (answers) response.end('{}')
  })
  await new Promise<void>((resolve) => sentry.listen(0, resolve))
  dsn = `http://key@localhost:${(sentry.address() as AddressInfo).port}/1`
})
afterEach(() => {
  vi.restoreAllMocks()
  sentry.closeAllConnections()
  sentry.close()
})

/** An envelope is one JSON per line: its header, the item's header and the event. */
const event = () => JSON.parse(received[0]!.split('\n')[2]!)

describe('notifyError', () => {
  it('sends the kind and the error, after the response', async () => {
    notifyError('send-failed', new TypeError('Resend down'), { dsn })
    expect(received).toEqual([])
    await respond()
    expect(received).toHaveLength(1)
    expect(event()).toMatchObject({
      tags: { kind: 'send-failed' },
      fingerprint: ['send-failed'],
      environment: 'development',
      exception: { values: [{ type: 'TypeError', value: 'Resend down' }] },
    })
  })

  it('uses the kind as the message when there is no error', async () => {
    notifyError('daily-cap', undefined, { dsn })
    await respond()
    expect(event().exception.values[0].value).toBe('daily-cap')
  })

  it('does nothing without SENTRY_DSN', () => {
    notifyError('send-failed', new Error('Resend down'), { dsn: undefined })
    expect(afterResponse).toEqual([])
  })

  it('never sends visitor data', async () => {
    const visitor = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'Hello, I would like to talk about a role.',
    }
    const ip = '203.0.113.7'
    const ipHash = 'a1'.repeat(32)
    const form = new FormData()
    for (const [name, value] of Object.entries(visitor)) form.set(name, value)
    form.set('cf-turnstile-response', 'visitor-token')

    await submitContact(form, ip, {
      verifyTurnstile: async () => true,
      // As in @upstash/redis, which quotes the command.
      rateLimit: async () => {
        throw new Error(`ERR, command was: ["eval","contact:ip:${ipHash}:1"]`)
      },
      sendEmail: async (input) => {
        throw new Error(`Resend: invalid reply_to <${input.email}>`, {
          cause: input,
        })
      },
      notifyError: (kind: ErrorKind, error) =>
        notifyError(kind, error, { dsn }),
    })
    await respond()

    expect(received).toHaveLength(2)
    const sent = received.join('\n')
    expect(sent).toContain('invalid reply_to <[e-mail]>')
    expect(sent).toContain('contact:ip:[hash]')
    for (const value of [
      ...Object.values(visitor),
      ip,
      ipHash,
      'visitor-token',
    ]) {
      expect(sent).not.toContain(value)
    }
    // Nothing but the error and what identifies the SDK: no request, user or breadcrumbs.
    expect(Object.keys(event()).sort()).toEqual([
      'contexts',
      'environment',
      'event_id',
      'exception',
      'fingerprint',
      'level',
      'platform',
      'sdk',
      'tags',
      'timestamp',
    ])
  })

  it('gives up when Sentry does not answer', async () => {
    answers = false
    notifyError('send-failed', new Error('Resend down'), { dsn, timeoutMs: 50 })
    await expect(respond()).resolves.toBeDefined()
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('notify the owner'),
      expect.any(Error),
    )
  })

  it('does not throw when Sentry is unreachable', async () => {
    await new Promise((resolve) => sentry.close(resolve))
    notifyError('send-failed', new Error('Resend down'), { dsn })
    await expect(respond()).resolves.toBeDefined()
  })
})
