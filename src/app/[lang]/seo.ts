import 'server-only'

import type { Metadata } from 'next'

import {
  defaultLocale,
  htmlLang,
  locales,
  type Dictionary,
  type Locale,
} from './dictionaries'

/** Value of `og:locale` for each locale. */
const ogLocale: Record<Locale, string> = { pt: 'pt_BR', en: 'en_US' }

/** Path of each locale's home page; relative URLs resolve against `metadataBase`. */
export const homePath = (lang: Locale) => `/${lang}`

/** Path of a case study page (issue #33). */
export const casePath = (lang: Locale, slug: string) => `/${lang}/cases/${slug}`

/** `hreflang` alternates of the home page: one per locale, `x-default` → `/en`. */
export const homeLanguages: Record<string, string> = {
  ...Object.fromEntries(
    locales.map((locale) => [htmlLang[locale], homePath(locale)]),
  ),
  'x-default': homePath(defaultLocale),
}

/** Meta description: the role and the hero line, as on the page. */
export const homeDescription = (dict: Dictionary) =>
  `${dict.person.role}. ${dict.hero.tagline}.`

/**
 * Metadata of the home page in its language. The Open Graph image comes from
 * `opengraph-image.tsx`; the Twitter card falls back to it.
 */
export function homeMetadata(dict: Dictionary, lang: Locale): Metadata {
  const title = dict.home.title
  const description = homeDescription(dict)
  const url = homePath(lang)

  return {
    title,
    description,
    alternates: { canonical: url, languages: homeLanguages },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: dict.person.name,
      locale: ogLocale[lang],
      alternateLocale: locales
        .filter((locale) => locale !== lang)
        .map((locale) => ogLocale[locale]),
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}
