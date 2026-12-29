import 'server-only'

import { Resend } from 'resend'

import { env } from '@/lib/env'

import type { ContactInput } from './schema'

/** Resend's test sender, until `site@<domain>` is verified (`CONTACT_FROM_EMAIL`). */
export const defaultFrom = 'onboarding@resend.dev'

type Options = {
  apiKey?: string
  to?: string
  from?: string
  baseUrl?: string
  timeoutMs?: number
}

/** E-mails a message to the owner, with the visitor as `reply-to`. Throws on failure. */
export async function sendContactEmail(
  { name, email, message }: ContactInput,
  {
    apiKey = env.RESEND_API_KEY,
    to = env.CONTACT_TO_EMAIL,
    from = env.CONTACT_FROM_EMAIL ?? defaultFrom,
    baseUrl = env.RESEND_BASE_URL,
    timeoutMs = 10_000,
  }: Options = {},
): Promise<void> {
  if (!apiKey || !to) {
    throw new Error('RESEND_API_KEY or CONTACT_TO_EMAIL is not set')
  }
  // Resend accepts and "delivers" to its test domain, but nobody reads that inbox.
  if (to.toLowerCase().endsWith('@resend.dev')) {
    throw new Error('CONTACT_TO_EMAIL is a @resend.dev address nobody reads')
  }
  const resend = new Resend(apiKey, baseUrl ? { baseUrl } : undefined)
  // No retry after the timeout: Resend may already have accepted the message.
  const { error } = await resend.emails.send(
    {
      from,
      to,
      replyTo: email,
      subject: `[Site] ${name}`,
      text: `Name: ${name}\nE-mail: ${email}\n\n${message}\n`,
    },
    { signal: AbortSignal.timeout(timeoutMs) },
  )
  if (error) throw new Error(`Resend: ${error.name}: ${error.message}`)
}
