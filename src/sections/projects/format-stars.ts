import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'

/** "1 star", "12 stars", "1.234 estrelas": the plural form and digits of the locale. */
export function formatStars(
  count: number,
  lang: Locale,
  texts: Dictionary['projects']['stars'],
): string {
  const form =
    new Intl.PluralRules(lang).select(count) === 'one' ? 'one' : 'other'
  return texts[form].replace(
    '{count}',
    new Intl.NumberFormat(lang).format(count),
  )
}
