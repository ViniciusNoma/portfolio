import 'server-only'

import type { ExhaustiveDataCollection } from '@sentry/node'
import { after } from 'next/server'

import { env } from '@/lib/env'

export type ErrorKind =
  'send-failed' | 'turnstile-error' | 'rate-limit-unavailable' | 'daily-cap'

export type NotifyError = (kind: ErrorKind, error?: unknown) => void

type Options = {
  dsn?: string
  timeoutMs?: number
}

/** `satisfies` breaks the build when a Sentry update adds a category to decide on. */
const collectNothing = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: false, response: false },
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
  frameContextLines: 0,
} satisfies ExhaustiveDataCollection

/**
 * Tells the owner that the form is failing. This is the only file that knows Sentry, whose
 * alert rule sends the e-mail. It runs after the response, so the visitor never waits for
 * it. Without `SENTRY_DSN` it does nothing: the error is only in the logs.
 */
export function notifyError(
  kind: ErrorKind,
  error: unknown = new Error(kind),
  { dsn = env.SENTRY_DSN, timeoutMs = 3000 }: Options = {},
): void {
  if (!dsn) return
  after(async () => {
    try {
      await sendToSentry(kind, withoutVisitorData(error), dsn, timeoutMs)
    } catch (failure) {
      console.error('[contact] Could not notify the owner:', failure)
    }
  })
}

/**
 * Uses its own client instead of `Sentry.init()`, which would also hook into the requests
 * of the whole server. The SDK loads only when there is something to report.
 */
async function sendToSentry(
  kind: ErrorKind,
  error: Error,
  dsn: string,
  timeoutMs: number,
): Promise<void> {
  const { NodeClient, Scope, defaultStackParser, makeNodeTransport } =
    await import('@sentry/node')
  const client = new NodeClient({
    dsn,
    environment: env.VERCEL_ENV ?? 'development',
    dataCollection: collectNothing,
    includeServerName: false,
    integrations: [],
    stackParser: defaultStackParser,
    transport: makeNodeTransport,
  })
  client.init()

  const scope = new Scope()
  scope.setTag('kind', kind)
  // One Sentry issue per kind: the alert rule is limited to one e-mail per hour per issue.
  scope.setFingerprint([kind])
  client.captureException(error, undefined, scope)
  if (!(await client.close(timeoutMs))) {
    throw new Error('Sentry did not answer in time')
  }
}

/**
 * A copy with only the name, message and stack. Resend can quote e-mail addresses in its
 * messages, and Upstash quotes the command, which has the hash of the IP.
 */
function withoutVisitorData(error: unknown): Error {
  const original = error instanceof Error ? error : new Error(String(error))
  const copy = new Error(
    original.message
      .replace(/[^\s<>()"'`,:;]+@[^\s<>()"'`,:;]+/g, '[e-mail]')
      .replace(/[0-9a-f]{64}/g, '[hash]'),
  )
  copy.name = original.name
  copy.stack = original.stack
  return copy
}
