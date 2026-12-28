/**
 * Stand-in for Resend, Cloudflare's siteverify, Upstash Redis and Sentry, so the e2e tests never
 * send an e-mail or touch a real service. Run with
 * `E2E_CONTACT_MOCK='<json>' node tests/support/contact-mock-server.ts`, the JSON being
 * `contactMockConfig` from `contact-mock.ts`. See `playwright.config.ts`.
 *
 * - `POST /resend/emails` records the e-mail; a subject with `resendFailureName` fails.
 * - `POST /siteverify` accepts only `passToken` with the e2e secret key.
 * - `POST /upstash` runs the two rate limit scripts on in-memory counters.
 * - `POST /api/1/envelope/` records what is sent to Sentry.
 * - `/__…` routes let the tests read e-mails and reports, and steer the Upstash mock.
 */
import { createServer, type IncomingMessage } from 'node:http'

import type { ContactMockConfig, SentEmail } from './contact-mock'

const config = JSON.parse(
  process.env.E2E_CONTACT_MOCK ?? 'null',
) as ContactMockConfig | null
if (!config) throw new Error('Usage: E2E_CONTACT_MOCK=<json> node …')
const {
  port: contactMockPort,
  secrets: e2eContactSecrets,
  passToken,
  resendFailureName,
} = config

const emails: SentEmail[] = []
/** Raw Sentry envelopes. */
const reports: string[] = []
const counters = new Map<string, number>()
/** Per-IP keys for which Upstash answers 500 ("Upstash down"). */
const downKeys = new Set<string>()

async function read(request: IncomingMessage): Promise<string> {
  let body = ''
  for await (const chunk of request) body += chunk
  return body
}

function json(status: number, body: unknown) {
  return { status, body: JSON.stringify(body) }
}

/** The sliding window (per IP) and fixed window (site-wide) scripts of @upstash/ratelimit. */
function upstash(command: (string | number)[]) {
  const [name, script, numKeys, ...rest] = command
  if (name === 'evalsha') return json(400, { error: 'NOSCRIPT mock' })
  if (name !== 'eval' || typeof script !== 'string') {
    return json(400, { error: `Unsupported command ${name}` })
  }
  const keys = rest.slice(0, Number(numKeys)).map(String)
  const args = rest.slice(Number(numKeys)).map(Number)
  const key = keys[0]!
  if ([...downKeys].some((down) => key.startsWith(`contact:ip:${down}`))) {
    return json(500, { error: 'mock: Upstash is down' })
  }
  const limit = args[0]!
  const current = counters.get(key) ?? 0
  if (script.includes('previousKey')) {
    if (current >= limit) return json(200, { result: [-1, limit] })
    counters.set(key, current + 1)
    return json(200, { result: [limit - (current + 1), limit] })
  }
  counters.set(key, current + 1)
  return json(200, { result: [current + 1, limit] })
}

createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost')
  const body = request.method === 'POST' ? await read(request) : ''
  const auth = request.headers.authorization
  let answer = json(404, { error: 'not found' })

  if (url.pathname === '/health') {
    answer = { status: 200, body: 'ok' }
  } else if (url.pathname === '/resend/emails') {
    if (auth !== `Bearer ${e2eContactSecrets.RESEND_API_KEY}`) {
      answer = json(401, { name: 'missing_api_key', message: 'Bad key' })
    } else {
      const email = JSON.parse(body) as SentEmail
      answer = email.subject.includes(resendFailureName)
        ? json(500, { name: 'application_error', message: 'mock failure' })
        : (emails.push(email), json(200, { id: `email-${emails.length}` }))
    }
  } else if (url.pathname === '/siteverify') {
    const form = new URLSearchParams(body)
    const success =
      form.get('secret') === e2eContactSecrets.TURNSTILE_SECRET_KEY &&
      form.get('response') === passToken
    answer = json(200, {
      success,
      'error-codes': success ? [] : ['invalid-input-response'],
    })
  } else if (url.pathname.startsWith('/upstash')) {
    if (auth !== `Bearer ${e2eContactSecrets.UPSTASH_REDIS_REST_TOKEN}`) {
      answer = json(401, { error: 'Unauthorized' })
    } else if (url.pathname === '/upstash/pipeline') {
      // Auto-pipelining: an array of commands, one result or error each.
      const results = (JSON.parse(body) as (string | number)[][]).map(upstash)
      const down = results.find((result) => result.status === 500)
      answer = down ?? {
        status: 200,
        body: JSON.stringify(results.map((result) => JSON.parse(result.body))),
      }
    } else {
      answer = upstash(JSON.parse(body) as (string | number)[])
    }
  } else if (url.pathname === '/api/1/envelope/') {
    reports.push(body)
    answer = json(200, {})
  } else if (url.pathname === '/__reports') {
    answer = json(200, reports)
  } else if (url.pathname === '/__emails') {
    answer = json(200, emails)
  } else if (url.pathname === '/__upstash/down') {
    downKeys.add(String(url.searchParams.get('ipKey')))
    answer = json(200, { ok: true })
  } else if (url.pathname === '/__upstash/site-count') {
    const count = Number(url.searchParams.get('count'))
    for (const key of counters.keys()) {
      if (key.startsWith('contact:site')) counters.delete(key)
    }
    // Fixed daily window: the bucket is today's.
    const bucket = Math.floor(Date.now() / 86_400_000)
    counters.set(`contact:site:all:${bucket}`, count)
    answer = json(200, { ok: true })
  }

  response
    .writeHead(answer.status, { 'content-type': 'application/json' })
    .end(answer.body)
}).listen(contactMockPort)
