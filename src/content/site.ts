import type { Locale } from '@/app/[lang]/dictionaries'
import { cases } from '@/content/cases'

/** Shows the "Open to opportunities" badge in the hero. */
export const openToWork = true

/** GitHub user whose pinned repositories the Projects section shows. */
export const githubLogin = 'ViniciusNoma'

export const links = {
  github: `https://github.com/${githubLogin}`,
  linkedin: 'https://www.linkedin.com/in/vinicius-yukio-noma/',
  /** This site's source code (footer). */
  repository: `https://github.com/${githubLogin}/portfolio`,
  email: 'viniciusnoma.developer@gmail.com',
} as const

/** Résumé PDFs in `public/cv/`: to update one, replace the file and keep its name. */
export const cvPaths: Record<Locale, string> = {
  pt: '/cv/vinicius-noma-fullstack-pt.pdf',
  en: '/cv/vinicius-noma-fullstack-en.pdf',
}

/**
 * Page sections, in order. The ids are the same in both languages (`/en#projects`). `cases`
 * is hidden while the list in `content/cases/` is empty: use `visibleSectionIds`.
 */
export const sectionIds = [
  'cases',
  'projects',
  'about',
  'stacks',
  'contact',
] as const
export type SectionId = (typeof sectionIds)[number]

/** The sections on the page: Cases only once there is a case. */
export const visibleSectionIds: readonly SectionId[] = sectionIds.filter(
  (id) => id !== 'cases' || cases.length > 0,
)
