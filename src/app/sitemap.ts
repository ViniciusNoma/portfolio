import type { MetadataRoute } from 'next'

import { locales, type Locale } from '@/app/[lang]/dictionaries'
import {
  caseLanguages,
  casePath,
  homeLanguages,
  homePath,
} from '@/app/[lang]/seo'
import { cases } from '@/content/cases'
import { siteUrl } from '@/lib/site-url'

const absolute = (path: string) => new URL(path, siteUrl).href

/** One entry per locale of a page, each with the page's `hreflang` alternates. */
function entries(
  pathOf: (lang: Locale) => string,
  alternates: Record<string, string>,
): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(alternates).map(([hreflang, path]) => [
      hreflang,
      absolute(path),
    ]),
  )
  return locales.map((locale) => ({
    url: absolute(pathOf(locale)),
    alternates: { languages },
  }))
}

/** Both home pages, then every case study page in both languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...entries(homePath, homeLanguages),
    ...cases.flatMap(({ slug }) =>
      entries((lang) => casePath(lang, slug), caseLanguages(slug)),
    ),
  ]
}
