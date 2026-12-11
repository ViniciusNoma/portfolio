/** A month as `YYYY-MM`, the format of `<time datetime>`. */
export type YearMonth = `${number}-${number}`

export interface Job {
  company: string
  /** In English on both pages. */
  role: string
  start: YearMonth
  /** `null` while it is the current job. */
  end: YearMonth | null
}

/** Work experience, newest first (experience notes, section 4). */
export const jobs: readonly Job[] = [
  {
    company: 'Z.ro Global Payments',
    role: 'Full Stack Software Engineer',
    start: '2025-07',
    end: null,
  },
  {
    company: 'StartSe',
    role: 'Full Stack Software Engineer',
    start: '2021-07',
    end: '2025-07',
  },
  {
    company: 'Unect Jr.',
    role: 'Full Stack Software Engineer',
    start: '2020-02',
    end: '2021-02',
  },
]

/** The degree name is in the dictionary (`about.degree`). */
export const education = {
  institution: 'UTFPR',
  start: 2017,
  end: 2023,
} as const

export interface Certification {
  name: string
  /** Key of its description in the dictionary's `about` texts. */
  descriptionKey: 'jlpt'
  /** Verification page (Credly, for example), when there is one. */
  url?: string
}

/** Only certifications already earned: nothing "in progress". */
export const certifications: readonly Certification[] = [
  { name: 'JLPT N1', descriptionKey: 'jlpt' },
]
