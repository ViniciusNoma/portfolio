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
 * Checks a Turnstile token with Cloudflare's `siteverify`. Throws when the check itself
 * fails, as without the secret key: the caller refuses the message (decided with the
 * owner: no message goes out unverified).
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
  if (!secret) throw new Error('TURNSTILE_SECRET_KEY is not set')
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
    const codes = result['error-codes'] ?? []
    // The key is wrong, not the token: every message would be refused.
    if (codes.includes('invalid-input-secret')) {
      throw new Error('Cloudflare refused TURNSTILE_SECRET_KEY')
    }
    console.warn('[contact] Turnstile refused the token:', codes)
    return false
  }
  return true
}
