import type { YearMonth } from '@/content/timeline'

/**
 * Short month and year for a timeline entry: "jul 2025" (pt-BR) or "Jul 2025" (en).
 * `Intl` writes "jul. de 2025" in Portuguese; the dot and the "de" are dropped so
 * both languages read the same way.
 */
export function formatMonth(month: YearMonth, locale: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(Date.UTC(year!, monthNumber! - 1, 1))
  const parts = new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ''
  return `${part('month').replace(/\.$/, '')} ${part('year')}`
}
