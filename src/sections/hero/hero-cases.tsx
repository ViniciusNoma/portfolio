import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import { casePath } from '@/app/[lang]/seo'
import { cases } from '@/content/cases'

/**
 * Short list of the case studies, in the order of `content/cases.ts`: title and result, each
 * item one link. Below `lg` there is no free space beside the text, so only the first shows.
 */
export function HeroCases({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  return (
    <div data-hero-cases>
      <p
        id="hero-cases-label"
        className="text-sm font-semibold tracking-wide text-text-muted uppercase"
      >
        {dict.hero.casesLabel}
      </p>
      <ul
        aria-labelledby="hero-cases-label"
        className="mt-3 divide-y divide-border border-y border-border"
      >
        {cases.map((study, index) => (
          <li
            key={study.slug}
            className={index === 0 ? undefined : 'hidden lg:block'}
          >
            <a
              href={casePath(lang, study.slug)}
              className="group block rounded-sm py-4"
            >
              <span className="block font-medium underline-offset-4 group-hover:underline">
                {study.title[lang]}
              </span>{' '}
              <span className="mt-1 block text-sm text-text-muted">
                {study.result.text[lang]}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
