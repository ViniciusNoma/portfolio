import type { ContactField } from './schema'

/**
 * What the Server Action answers. Only codes cross the network: the form turns them
 * into texts from the page's dictionary, so errors show in the page language.
 */
export type ContactState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'invalid'; invalid: ContactField[] }
  /** Turnstile token missing, invalid or expired. */
  | { status: 'verify-failed' }
  /** 3 messages in the last hour from this IP. */
  | { status: 'rate-limited' }
  /** Resend error, missing configuration or the daily cap (which is not revealed). */
  | { status: 'send-failed' }

export const initialContactState: ContactState = { status: 'idle' }

/** Name of the honeypot field: people never see it, simple bots fill it in. */
export const honeypotField = 'website'
/** Name of the hidden field the Turnstile widget adds to the form. */
export const turnstileField = 'cf-turnstile-response'
