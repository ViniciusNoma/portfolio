import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { SkipLink } from '@/components/layout/skip-link'
import { About } from '@/sections/about/about'
import { Cases } from '@/sections/cases/cases'
import { Contact } from '@/sections/contact/contact'
import { Hero } from '@/sections/hero/hero'
import { Projects } from '@/sections/projects/projects'
import { Stacks } from '@/sections/stacks/stacks'

import { getDictionary, hasLocale } from './dictionaries'
import { homeMetadata } from './seo'

// Pinned repositories refresh within an hour, without a deploy (issue #8). A literal:
// Next.js reads segment config statically.
export const revalidate = 3600

export async function generateMetadata({
  params,
}: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  return homeMetadata(await getDictionary(lang), lang)
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = await getDictionary(lang)

  return (
    <>
      <SkipLink label={dict.header.skipToContent} target="content" />
      <Header dict={dict} lang={lang} />
      <main id="content" className="scroll-mt-16 pt-16">
        <Hero dict={dict} lang={lang} />
        <Cases dict={dict} lang={lang} />
        <Projects dict={dict} lang={lang} />
        <About dict={dict} lang={lang} />
        <Stacks dict={dict} />
        <Contact dict={dict} lang={lang} />
      </main>
      <Footer dict={dict} />
    </>
  )
}
