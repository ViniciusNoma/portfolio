import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import { cases } from '@/content/cases'

import { CaseCard } from './case-card'

/** Case studies, in the order of `content/cases.ts`. Not rendered while there is none. */
export function Cases({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  if (cases.length === 0) return null

  return (
    <section
      id="cases"
      aria-labelledby="cases-title"
      className="mx-auto max-w-5xl scroll-mt-16 border-t border-border px-4 py-16 md:px-6 lg:py-24"
    >
      <h2 id="cases-title" className="text-2xl font-semibold md:text-3xl">
        {dict.nav.cases}
      </h2>
      <ul className="mt-8 grid gap-6 md:grid-cols-2">
        {cases.map((study) => (
          <li key={study.slug}>
            <CaseCard study={study} dict={dict} lang={lang} />
          </li>
        ))}
      </ul>
    </section>
  )
}
