import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import { ChevronDownIcon } from '@/components/ui/icons'
import { cases, type CaseStudy } from '@/content/cases'
import { formatCount } from '@/lib/format-count'

import { CaseCard } from './case-card'

/** Two full rows of the grid from `md` up; the other cases sit behind "see more". */
const visibleCount = 4

/**
 * Case studies, in the order of `content/cases/index.ts`. Not rendered while there is none.
 * "See more" is a native `<details>`: it works without JavaScript, and the hidden cases
 * stay in the HTML for search engines and find-in-page.
 *
 * The control is first in the HTML, as `<details>` requires, and `order-last` draws it after
 * the cases it reveals. Browsers without `::details-content` cannot reorder it: there it
 * stays above them.
 */
export function Cases({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  if (cases.length === 0) return null
  const hidden = cases.slice(visibleCount)

  return (
    <section
      id="cases"
      aria-labelledby="cases-title"
      className="mx-auto max-w-5xl scroll-mt-16 border-t border-border px-4 py-16 md:px-6 lg:py-24"
    >
      <h2 id="cases-title" className="text-2xl font-semibold md:text-3xl">
        {dict.nav.cases}
      </h2>
      <div className="mt-8">
        <CaseGrid
          studies={cases.slice(0, visibleCount)}
          dict={dict}
          lang={lang}
        />
      </div>

      {hidden.length > 0 && (
        <details className="group/more-cases mt-6 flex flex-col">
          <summary className="order-last mx-auto flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-md border border-border-input px-5 font-medium hover:bg-surface motion-safe:transition-colors motion-safe:duration-150 md:w-fit [&::-webkit-details-marker]:hidden">
            {/* One of the two is always `display: none`, so the accessible name follows the visible text. */}
            <span className="group-open/more-cases:hidden">
              {formatCount(hidden.length, lang, dict.cases.seeMore)}
            </span>
            <span className="hidden group-open/more-cases:inline">
              {dict.cases.seeLess}
            </span>
            <ChevronDownIcon className="size-5 shrink-0 group-open/more-cases:rotate-180 motion-safe:transition-transform motion-safe:duration-150" />
          </summary>
          <div className="mt-6 supports-[selector(::details-content)]:mt-0 supports-[selector(::details-content)]:mb-6">
            <CaseGrid studies={hidden} dict={dict} lang={lang} />
          </div>
        </details>
      )}
    </section>
  )
}

function CaseGrid({
  studies,
  dict,
  lang,
}: {
  studies: readonly CaseStudy[]
  dict: Dictionary
  lang: Locale
}) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {studies.map((study) => (
        <li key={study.slug}>
          <CaseCard study={study} dict={dict} lang={lang} />
        </li>
      ))}
    </ul>
  )
}
