import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { SkipLink } from '@/components/layout/skip-link'
import { cases } from '@/content/cases'
import { CaseStudyArticle } from '@/sections/cases/case-study'

import { getDictionary, hasLocale } from '../../dictionaries'
import { caseMetadata, casePath, caseSubpath, homePath } from '../../seo'

// Only the cases in `content/cases.ts` exist. An unknown slug never gets here: `proxy.ts`
// rewrites it to the localized 404 page.
export const dynamicParams = false

/** One page per case in each locale; the layout gives the locales. */
export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }))
}

const findCase = (slug: string) => cases.find((study) => study.slug === slug)

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/cases/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  const study = findCase(slug)
  if (!hasLocale(lang) || !study) notFound()
  return caseMetadata(await getDictionary(lang), lang, study)
}

export default async function CasePage({
  params,
}: PageProps<'/[lang]/cases/[slug]'>) {
  const { lang, slug } = await params
  const index = cases.findIndex((study) => study.slug === slug)
  const study = cases[index]
  if (!hasLocale(lang) || !study) notFound()
  const dict = await getDictionary(lang)
  // The case after this one, back to the first after the last; none with a single case.
  const next = cases.length > 1 ? cases[(index + 1) % cases.length] : undefined

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink label={dict.header.skipToContent} target="content" />
      <Header
        dict={dict}
        lang={lang}
        homeHref={homePath(lang)}
        path={caseSubpath(slug)}
      />
      <main
        id="content"
        className="mx-auto w-full max-w-5xl flex-1 scroll-mt-16 px-4 pt-28 pb-16 md:px-6 lg:pt-32 lg:pb-24"
      >
        <CaseStudyArticle study={study} dict={dict} lang={lang} />

        <nav
          aria-label={dict.cases.pagination}
          className="mt-16 flex flex-wrap justify-between gap-4 border-t border-border pt-8"
        >
          <a
            href={`${homePath(lang)}#cases`}
            className="rounded-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            <span aria-hidden="true">← </span>
            {dict.cases.back}
          </a>
          {next && (
            <a
              href={casePath(lang, next.slug)}
              className="rounded-sm text-right font-medium text-accent underline-offset-4 hover:underline"
            >
              {dict.cases.next}: {next.title[lang]}
              <span aria-hidden="true"> →</span>
            </a>
          )}
        </nav>
      </main>
      <Footer dict={dict} />
    </div>
  )
}
