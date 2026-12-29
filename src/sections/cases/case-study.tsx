import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import type { CaseStudy } from '@/content/cases'
import type { LocalizedParagraphs } from '@/content/localized'

function Paragraphs({
  text,
  lang,
}: {
  text: LocalizedParagraphs
  lang: Locale
}) {
  return text[lang].map((paragraph) => <p key={paragraph}>{paragraph}</p>)
}

const sectionTitle = 'text-xl font-semibold text-text md:text-2xl'
const subTitle = 'font-semibold text-text'
const sideTitle =
  'text-sm font-semibold tracking-wide text-text-muted uppercase'

/**
 * A case study: title, company and period, result, the four sections, the limits if any and the stack. On
 * desktop the result and the stack sit in a side column and the text keeps ≤ ~70 characters
 * per line.
 */
export function CaseStudyArticle({
  study,
  dict,
  lang,
}: {
  study: CaseStudy
  dict: Dictionary
  lang: Locale
}) {
  const { highlight } = study.result
  const Diagram = study.diagram?.Svg

  return (
    <article aria-labelledby="case-title">
      <header>
        <h1
          id="case-title"
          className="text-3xl font-semibold tracking-tight md:text-5xl"
        >
          {study.title[lang]}
        </h1>
        <p className="mt-3 text-lg text-text-muted">
          {study.company[lang]} · {study.period[lang]}
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <section
          aria-labelledby="case-result"
          data-case-result
          className="rounded-lg border border-border bg-surface p-5 lg:col-start-2 lg:row-start-1"
        >
          <h2 id="case-result" className={sideTitle}>
            {dict.cases.result}
          </h2>
          {highlight && (
            <p className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-semibold whitespace-nowrap text-accent">
                {highlight.value}
              </span>
              <span className="text-sm text-text-muted">
                {highlight.label[lang]}
              </span>
            </p>
          )}
          <p className="mt-2 font-medium">{study.result.text[lang]}</p>
        </section>

        <div className="flex max-w-[70ch] flex-col gap-10 text-text-muted lg:col-start-1 lg:row-span-2 lg:row-start-1 [&_p]:leading-relaxed">
          <section aria-labelledby="case-constraint" className="space-y-4">
            <h2 id="case-constraint" className={sectionTitle}>
              {dict.cases.constraint}
            </h2>
            <Paragraphs text={study.constraint} lang={lang} />
          </section>

          <section aria-labelledby="case-my-part" className="space-y-4">
            <h2 id="case-my-part" className={sectionTitle}>
              {dict.cases.myPart}
            </h2>
            <Paragraphs text={study.myPart} lang={lang} />
          </section>

          <section aria-labelledby="case-decision" className="space-y-4">
            <h2 id="case-decision" className={sectionTitle}>
              {dict.cases.decision}
            </h2>
            <h3 className={subTitle}>{dict.cases.options}</h3>
            <ul className="list-disc space-y-1 pl-5">
              {study.decision.options[lang].map((option) => (
                <li key={option}>{option}</li>
              ))}
            </ul>
            <h3 className={subTitle}>{dict.cases.choice}</h3>
            <p>{study.decision.choice[lang]}</p>
            <h3 className={subTitle}>{dict.cases.why}</h3>
            <Paragraphs text={study.decision.why} lang={lang} />
          </section>

          <section aria-labelledby="case-outcome" className="space-y-4">
            <h2 id="case-outcome" className={sectionTitle}>
              {dict.cases.outcome}
            </h2>
            <Paragraphs text={study.outcome} lang={lang} />
          </section>

          {study.limits && (
            <section aria-labelledby="case-limits" className="space-y-4">
              <h2 id="case-limits" className={sectionTitle}>
                {dict.cases.limits}
              </h2>
              <Paragraphs text={study.limits} lang={lang} />
            </section>
          )}

          {Diagram && study.diagram && (
            // The SVG is hidden from assistive technology; the caption says the same.
            <figure className="space-y-3">
              <div className="rounded-lg border border-border p-4">
                <Diagram lang={lang} />
              </div>
              <figcaption className="text-sm">
                <span className="font-semibold text-text">
                  {dict.cases.diagram}:{' '}
                </span>
                {study.diagram.description[lang]}
              </figcaption>
            </figure>
          )}
        </div>

        <section
          aria-labelledby="case-stack"
          className="self-start lg:col-start-2 lg:row-start-2"
        >
          <h2 id="case-stack" className={sideTitle}>
            {dict.cases.stack}
          </h2>
          <dl className="mt-3 space-y-3 text-sm">
            {study.stack.map((item) => (
              <div key={item.name}>
                <dt className="font-mono font-medium">{item.name}</dt>
                <dd className="text-text-muted">{item.role[lang]}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </article>
  )
}
