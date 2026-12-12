import type { MetadataRoute } from 'next'

import { locales } from '@/app/[lang]/dictionaries'
import { homeLanguages, homePath } from '@/app/[lang]/seo'
import { siteUrl } from '@/lib/site-url'

const absolute = (path: string) => new URL(path, siteUrl).href

/** Both home pages, each with its `hreflang` alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(homeLanguages).map(([hreflang, path]) => [
      hreflang,
      absolute(path),
    ]),
  )
  return locales.map((locale) => ({
    url: absolute(homePath(locale)),
    alternates: { languages },
  }))
}
