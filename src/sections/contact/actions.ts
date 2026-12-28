'use server'

import { headers } from 'next/headers'

import { sendContactEmail } from './email'
import { notifyError } from './notify-error'
import { createRateLimit } from './rate-limit'
import type { ContactState } from './state'
import { submitContact } from './submit'
import { verifyTurnstile } from './turnstile'

/** First address of `x-forwarded-for`, which Vercel sets (and overwrites) to the client's IP. */
async function clientIp(): Promise<string | undefined> {
  const list = await headers()
  const forwarded = list.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || list.get('x-real-ip') || undefined
}

/**
 * Server Action of the contact form. It runs on POST only, so the page stays static.
 */
export async function sendContactMessage(
  _previous: ContactState,
  form: FormData,
): Promise<ContactState> {
  return submitContact(form, await clientIp(), {
    verifyTurnstile,
    rateLimit: createRateLimit(),
    sendEmail: sendContactEmail,
    notifyError,
  })
}
