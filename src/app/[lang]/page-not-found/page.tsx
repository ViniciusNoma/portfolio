import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { SkipLink } from '@/components/layout/skip-link'

import { getDictionary, hasLocale } from '../dictionaries'

/**
 * The 404 page of each language, prerendered. `proxy.ts` rewrites every unknown path to it
 * with a 404 status: a `notFound()` thrown at request time would send an empty HTML shell
 * and leave the text to JavaScript.
 */
export async function generateMetadata({
  params,
}: PageProps<'/[lang]/page-not-found'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  return {
    title: `${dict.notFound.title} · ${dict.person.name}`,
    robots: { index: false },
  }
}

export default async function PageNotFound({
  params,
}: PageProps<'/[lang]/page-not-found'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  const home = `/${lang}`

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink label={dict.header.skipToContent} target="content" />
      <Header dict={dict} lang={lang} homeHref={home} />
      <main
        id="content"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start justify-center px-4 pt-32 pb-16 md:px-6"
      >
        <p className="font-mono text-sm text-accent">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-5xl">
          {dict.notFound.title}
        </h1>
        <p className="mt-4 text-lg text-text-muted">
          {dict.notFound.description}
        </p>
        <a
          href={home}
          className="mt-8 inline-flex h-11 items-center rounded-md bg-accent px-5 font-medium text-accent-fg underline-offset-4 hover:underline"
        >
          {dict.notFound.backHome}
        </a>
      </main>
      <Footer dict={dict} />
    </div>
  )
}
