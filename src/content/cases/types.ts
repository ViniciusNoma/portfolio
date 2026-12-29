import type { ComponentType } from 'react'

import type { Locale } from '@/app/[lang]/dictionaries'

import type { Localized, LocalizedParagraphs } from '../localized'

/** A technical case study: a card on the home page and a page of its own. */
export type CaseStudy = {
  /** URL segment, the same in both languages: `/pt/cases/<slug>`, `/en/cases/<slug>`. */
  slug: string
  title: Localized
  company: Localized
  period: Localized
  /** Two sentences, on the card. */
  summary: Localized
  /** One line; `highlight` is an optional number, such as `{ value: '~20', label: … }`. */
  result: { text: Localized; highlight?: { value: string; label: Localized } }
  /** Each technology with the role it played in the flow. */
  stack: readonly { name: string; role: Localized }[]
  /** What was the constraint. */
  constraint: LocalizedParagraphs
  /** What I did or led; says so when a part was someone else's work. */
  myPart: LocalizedParagraphs
  /** The options considered, the choice and why. */
  decision: {
    options: LocalizedParagraphs
    choice: Localized
    why: LocalizedParagraphs
  }
  /** What changed in production. */
  outcome: LocalizedParagraphs
  /** What the solution did not cover, told plainly. */
  limits?: LocalizedParagraphs
  /** Inline SVG with the palette tokens, and its equivalent text. */
  diagram?: { Svg: ComponentType<{ lang: Locale }>; description: Localized }
}
