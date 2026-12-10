import 'server-only'

import type pt from './dictionaries/pt.json'

export const locales = ['pt', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

/** Value of `<html lang>` for each locale. */
export const htmlLang: Record<Locale, string> = {
  pt: 'pt-BR',
  en: 'en',
}

/** `pt.json` is the source of truth: a key missing in `en.json` fails the typecheck. */
export type Dictionary = typeof pt

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  pt: () => import('./dictionaries/pt.json').then((module) => module.default),
  en: () => import('./dictionaries/en.json').then((module) => module.default),
}

export const hasLocale = (locale: string): locale is Locale =>
  (locales as readonly string[]).includes(locale)

export const getDictionary = (locale: Locale): Promise<Dictionary> =>
  dictionaries[locale]()
