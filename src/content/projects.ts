import type { Locale } from '@/app/[lang]/dictionaries'

export type Localized = Record<Locale, string>

/** What a pinned repository's card shows on top of its GitHub data. */
export type ProjectExtra = {
  /** Replaces the GitHub description. */
  description: Localized
  problemSolution?: { problem: Localized; solution: Localized }
  /** One measured number, such as `{ value: '400 ms', label: … }`. */
  highlight?: { value: string; label: Localized }
}

/**
 * Extra content for pinned repositories, keyed by repository name (issue #8). Every text
 * and number comes from the owner's notes; a pinned repository without an entry shows its
 * GitHub description in both languages.
 */
export const projectExtras: Readonly<Record<string, ProjectExtra>> = {}
