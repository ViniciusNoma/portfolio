import type { Locale } from '@/app/[lang]/dictionaries'

/** A text in each language. */
export type Localized = Record<Locale, string>

/** Paragraphs of text in each language. */
export type LocalizedParagraphs = Record<Locale, readonly string[]>
