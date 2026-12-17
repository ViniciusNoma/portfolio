import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import { casePath } from '@/app/[lang]/seo'
import type { CaseStudy } from '@/content/cases'

/** A case on the home page: title, company, two sentences, the stack, one result and the link. */
export function CaseCard({
  study,
  dict,
  lang,
}: {
  study: CaseStudy
  dict: Dictionary
  lang: Locale
}) {
  const titleId = `case-${study.slug}`
  const { highlight } = study.result

  return (
    <article
      aria-labelledby={titleId}
      data-case={study.slug}
      className="flex h-full flex-col gap-4 rounded-lg border border-border p-5 md:p-6"
    >
      <div>
        <h3 id={titleId} className="text-lg font-semibold">
          {study.title[lang]}
        </h3>
        <p className="mt-1 text-sm text-text-muted">{study.company[lang]}</p>
      </div>

      <p className="text-text-muted">{study.summary[lang]}</p>

      {/* Wraps between names, never inside one, on narrow screens. */}
      <ul
        data-case-stack
        aria-label={dict.cases.cardStack}
        className="flex flex-wrap gap-2"
      >
        {study.stack.map(({ name }) => (
          <li
            key={name}
            className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-xs whitespace-nowrap text-text-muted"
          >
            {name}
          </li>
        ))}
      </ul>

      <div data-case-result className="text-sm">
        {highlight && (
          <p className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold whitespace-nowrap text-accent">
              {highlight.value}
            </span>
            <span className="text-text-muted">{highlight.label[lang]}</span>
          </p>
        )}
        <p className="mt-1 font-medium">{study.result.text[lang]}</p>
      </div>

      {/* The link sits at the bottom, so cards in a row line it up. */}
      <a
        href={casePath(lang, study.slug)}
        // The visible text, then the case: "Read the case: <title>".
        aria-label={`${dict.cases.readCase}: ${study.title[lang]}`}
        className="mt-auto inline-flex items-center gap-2 self-start rounded-sm pt-2 font-medium text-accent underline-offset-4 hover:underline"
      >
        {dict.cases.readCase}
        <span aria-hidden="true">→</span>
      </a>
    </article>
  )
}
