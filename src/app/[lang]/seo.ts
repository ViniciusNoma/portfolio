import 'server-only'

import type { Metadata } from 'next'

import type { CaseStudy } from '@/content/cases'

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

/** Path of a case study page below its locale (issue #33). */
export const caseSubpath = (slug: string) => `/cases/${slug}`

/** Path of a case study page. */
export const casePath = (lang: Locale, slug: string) =>
  `${homePath(lang)}${caseSubpath(slug)}`

/** `hreflang` alternates of a page: one per locale, `x-default` → the English one. */
export const languagesOf = (
  pathOf: (lang: Locale) => string,
): Record<string, string> => ({
  ...Object.fromEntries(
    locales.map((locale) => [htmlLang[locale], pathOf(locale)]),
  ),
  'x-default': pathOf(defaultLocale),
})

/** `hreflang` alternates of the home page. */
export const homeLanguages = languagesOf(homePath)

/** `hreflang` alternates of a case study page. */
export const caseLanguages = (slug: string) =>
  languagesOf((lang) => casePath(lang, slug))

/** Meta description: the role and the hero line, as on the page. */
export const homeDescription = (dict: Dictionary) =>
  `${dict.person.role}. ${dict.hero.tagline}.`

/**
 * Metadata of a page in its language. The Open Graph image comes from the route's
 * `opengraph-image.tsx`; the Twitter card falls back to it.
 */
function pageMetadata(
  dict: Dictionary,
  lang: Locale,
  page: {
    title: string
    description: string
    path: string
    languages: Record<string, string>
    type: 'website' | 'article'
  },
): Metadata {
  const { title, description, path: url } = page
  return {
    title,
    description,
    alternates: { canonical: url, languages: page.languages },
    openGraph: {
      type: page.type,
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

/** Metadata of the home page in its language. */
export const homeMetadata = (dict: Dictionary, lang: Locale): Metadata =>
  pageMetadata(dict, lang, {
    title: dict.home.title,
    description: homeDescription(dict),
    path: homePath(lang),
    languages: homeLanguages,
    type: 'website',
  })

/** Title of a case study page: the case, then the site owner's name. */
export const caseTitle = (dict: Dictionary, lang: Locale, study: CaseStudy) =>
  `${study.title[lang]} · ${dict.person.name}`

/** Metadata of a case study page in its language: its title and its summary. */
export const caseMetadata = (
  dict: Dictionary,
  lang: Locale,
  study: CaseStudy,
): Metadata =>
  pageMetadata(dict, lang, {
    title: caseTitle(dict, lang, study),
    description: study.summary[lang],
    path: casePath(lang, study.slug),
    languages: caseLanguages(study.slug),
    type: 'article',
  })
