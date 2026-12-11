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
  TURNSTILE_SECRET_KEY: optional,
  UPSTASH_REDIS_REST_URL: optionalUrl,
  UPSTASH_REDIS_REST_TOKEN: optional,
})

export type Env = z.infer<typeof schema>

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = schema.safeParse(source)
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    )
  }
  return result.data
}

export const env = parseEnv(process.env)
