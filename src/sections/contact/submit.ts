import 'server-only'

import type { NotifyError } from './notify-error'
import type { RateLimit } from './rate-limit'
import { validateContact, type ContactInput } from './schema'
import { honeypotField, turnstileField, type ContactState } from './state'

export type ContactDeps = {
  verifyTurnstile: (token: string, ip: string | undefined) => Promise<boolean>
  /** `null` when the limit is off (no Upstash variables). */
  rateLimit: RateLimit | null
  sendEmail: (input: ContactInput) => Promise<void>
  /** Tells the owner. Not called for the visitor's mistakes, the per-IP limit or bots. */
  notifyError: NotifyError
}

const text = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

/**
 * The contact pipeline, in the order of issue #9: honeypot → zod → Turnstile → rate
 * limit → Resend. A message only counts against the limit once it passed the earlier
 * steps.
 */
export async function submitContact(
  form: FormData,
  ip: string | undefined,
  { verifyTurnstile, rateLimit, sendEmail, notifyError }: ContactDeps,
): Promise<ContactState> {
  // 1. A filled honeypot is a bot: answer "success" and send nothing.
  if (text(form, honeypotField) !== '') return { status: 'success' }

  // 2. The same schema as the client, always again on the server.
  const validation = validateContact({
    name: text(form, 'name'),
    email: text(form, 'email'),
    message: text(form, 'message'),
  })
  if (!validation.success) {
    return { status: 'invalid', invalid: validation.invalid }
  }

  // 3. Turnstile: no message goes out without a valid token.
  const token = text(form, turnstileField)
  try {
    if (!token || !(await verifyTurnstile(token, ip))) {
      return { status: 'verify-failed' }
    }
  } catch (error) {
    console.error('[contact] Could not verify the Turnstile token:', error)
    notifyError('turnstile-error', error)
    return { status: 'verify-failed' }
  }

  // 4. Rate limit, fail-open: if Upstash is down, send anyway and log the error.
  if (rateLimit) {
    try {
      const limit = await rateLimit(ip ?? 'unknown')
      if (limit === 'ip-limit') return { status: 'rate-limited' }
      if (limit === 'daily-cap') {
        console.warn('[contact] Daily cap reached: message refused.')
        notifyError('daily-cap')
        return { status: 'send-failed' }
      }
    } catch (error) {
      console.error('[contact] Rate limit unavailable, sending anyway:', error)
      notifyError('rate-limit-unavailable', error)
    }
  }

  // 5. Resend.
  try {
    await sendEmail(validation.data)
    return { status: 'success' }
  } catch (error) {
    console.error('[contact] Could not send the message:', error)
    notifyError('send-failed', error)
    return { status: 'send-failed' }
  }
}
