import 'server-only'

import { env } from '@/lib/env'

const defaultEndpoint =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify'

type Options = {
  secret?: string
  endpoint?: string
  fetch?: typeof fetch
}

/**
 * Checks a Turnstile token with Cloudflare's `siteverify`. Without the secret key every
 * token is refused (decided with the owner: no message goes out unverified).
 */
export async function verifyTurnstile(
  token: string,
  ip: string | undefined,
  {
    secret = env.TURNSTILE_SECRET_KEY,
    endpoint = env.TURNSTILE_VERIFY_URL ?? defaultEndpoint,
    fetch: fetchImpl = fetch,
  }: Options = {},
): Promise<boolean> {
  if (!secret) {
    console.error(
      '[contact] TURNSTILE_SECRET_KEY is not set: refusing the message.',
    )
    return false
  }
  const body = new URLSearchParams({ secret, response: token })
  if (ip) body.set('remoteip', ip)
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) {
    throw new Error(`Turnstile siteverify responded ${response.status}`)
  }
  const result = (await response.json()) as {
    success?: boolean
    'error-codes'?: string[]
  }
  if (result.success !== true) {
    console.warn(
      '[contact] Turnstile refused the token:',
      result['error-codes'],
    )
    return false
  }
  return true
}
