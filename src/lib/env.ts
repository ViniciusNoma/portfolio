import 'server-only'

import { z } from 'zod'

// Empty strings (as in `.env.example`) count as unset.
const optional = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().optional(),
)
const optionalUrl = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.url().optional(),
)
const optionalHttpUrl = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.url({ protocol: /^https?$/ }).optional(),
)
const optionalEmail = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.email().optional(),
)

/**
 * Server-only environment variables. All are optional so a clean clone builds;
 * each feature checks for the variables it needs. `NEXT_PUBLIC_*` vars are not here.
 */
const schema = z.object({
  GITHUB_TOKEN: optional,
  /** Defaults to GitHub's API; the e2e tests point it to a local mock. */
  GITHUB_GRAPHQL_URL: optionalUrl,
  RESEND_API_KEY: optional,
  CONTACT_TO_EMAIL: optionalEmail,
  /** `site@<domain>` once the domain is verified in Resend; see `contact/email.ts`. */
  CONTACT_FROM_EMAIL: optional,
  /** Defaults to Resend's API; the e2e tests point it to a local mock. */
  RESEND_BASE_URL: optionalUrl,
  TURNSTILE_SECRET_KEY: optional,
  /** Defaults to Cloudflare's `siteverify`; the e2e tests point it to a local mock. */
  TURNSTILE_VERIFY_URL: optionalUrl,
  UPSTASH_REDIS_REST_URL: optionalUrl,
  UPSTASH_REDIS_REST_TOKEN: optional,
  /** Where contact form failures are reported; see `contact/notify-error.ts`. */
  SENTRY_DSN: optionalHttpUrl,
  /** Public origin of the site (`https://<domain>`); see `lib/site-url.ts`. */
  SITE_URL: optionalHttpUrl,
  /** Set by Vercel: the production domain, without protocol. */
  VERCEL_PROJECT_PRODUCTION_URL: optional,
  /** Set by Vercel: `production`, `preview` or `development`. */
  VERCEL_ENV: optional,
})

export type Env = z.infer<typeof schema>

/**
 * Other names accepted for a variable. The Upstash integration on Vercel names its
 * variables `KV_REST_API_*`; the `UPSTASH_REDIS_REST_*` names win when both are set.
 */
const aliases = {
  UPSTASH_REDIS_REST_URL: 'KV_REST_API_URL',
  UPSTASH_REDIS_REST_TOKEN: 'KV_REST_API_TOKEN',
} as const

export function parseEnv(source: Record<string, string | undefined>): Env {
  const resolved = { ...source }
  for (const [name, alias] of Object.entries(aliases)) {
    if (!resolved[name]) resolved[name] = source[alias]
  }
  const result = schema.safeParse(resolved)
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    )
  }
  return result.data
}

export const env = parseEnv(process.env)
