import { createHmac } from 'node:crypto'

/** Port of the contact mock (`contact-mock-server.ts`): Resend, siteverify, Upstash, Sentry. */
export const contactMockPort = 3102
export const contactMock = `http://localhost:${contactMockPort}`

/** Fake keys of the e2e build: the tests check none of them reaches the client. */
export const e2eContactSecrets = {
  RESEND_API_KEY: 'e2e-resend-key-must-stay-on-the-server',
  TURNSTILE_SECRET_KEY: 'e2e-turnstile-secret-must-stay-on-the-server',
  UPSTASH_REDIS_REST_TOKEN: 'e2e-upstash-token-must-stay-on-the-server',
  SENTRY_DSN: `http://e2e_sentry_key@localhost:${contactMockPort}/1`,
} as const

export const e2eContactTo = 'owner@example.com'

/** Cloudflare's published test site key (always passes); the e2e tests fake the widget. */
export const e2eTurnstileSiteKey = '1x00000000000000000000AA'

/** Tokens the fake widget hands out; siteverify only accepts the first. */
export const passToken = 'e2e-pass-token'
export const failToken = 'e2e-fail-token'

/** Subject name that makes the Resend mock answer with an error. */
export const resendFailureName = 'Resend Failure'

/** Env of the e2e build and server. */
export const contactEnv = {
  ...e2eContactSecrets,
  CONTACT_TO_EMAIL: e2eContactTo,
  RESEND_BASE_URL: `${contactMock}/resend`,
  TURNSTILE_VERIFY_URL: `${contactMock}/siteverify`,
  UPSTASH_REDIS_REST_URL: `${contactMock}/upstash`,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: e2eTurnstileSiteKey,
}

/** The per-IP key the rate limit stores (same keyed hash as `rate-limit.ts`). */
export const ipKey = (ip: string) =>
  createHmac('sha256', e2eContactSecrets.UPSTASH_REDIS_REST_TOKEN)
    .update(ip)
    .digest('hex')

export type SentEmail = {
  from: string
  to: string | string[]
  reply_to: string | string[]
  subject: string
  text: string
}

/** What the mock server needs, passed to it as JSON in `E2E_CONTACT_MOCK`. */
export const contactMockConfig = {
  port: contactMockPort,
  secrets: e2eContactSecrets,
  passToken,
  resendFailureName,
}
export type ContactMockConfig = typeof contactMockConfig
