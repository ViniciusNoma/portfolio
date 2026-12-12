import 'server-only'

import { env, type Env } from './env'

/**
 * Public origin of the site, used for absolute URLs (canonical, `hreflang`, Open Graph,
 * sitemap). In order: `SITE_URL`; on Vercel, the project's production domain
 * (`VERCEL_PROJECT_PRODUCTION_URL`, set in every deployment); otherwise
 * `http://localhost:<PORT>`. Read at build time: `/pt` and `/en` are static.
 */
export function resolveSiteUrl(
  source: Pick<Env, 'SITE_URL' | 'VERCEL_PROJECT_PRODUCTION_URL'>,
  port: string | undefined = process.env.PORT,
): URL {
  if (source.SITE_URL) return new URL(source.SITE_URL)
  if (source.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${source.VERCEL_PROJECT_PRODUCTION_URL}`)
  }
  return new URL(`http://localhost:${port ?? 3000}`)
}

export const siteUrl = resolveSiteUrl(env)
