import { notFound } from 'next/navigation'

import { Header } from '@/components/layout/header'
import { SkipLink } from '@/components/layout/skip-link'
import { sectionIds } from '@/content/site'
import { About } from '@/sections/about/about'
import { Hero } from '@/sections/hero/hero'
import { Stacks } from '@/sections/stacks/stacks'

import { getDictionary, hasLocale } from './dictionaries'

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = await getDictionary(lang)

  return (
    <>
      <SkipLink label={dict.header.skipToContent} target="content" />
      <Header dict={dict} lang={lang} />
      <main id="content" className="scroll-mt-16 pt-16">
        <Hero dict={dict} />
        <About dict={dict} lang={lang} />
        <Stacks dict={dict} />
        {/* Section shells for the header anchors; each section's issue fills its content. */}
        {sectionIds
          .filter((id) => id !== 'about' && id !== 'stacks')
          .map((id) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
              className="mx-auto min-h-[60dvh] max-w-5xl scroll-mt-16 border-t border-border px-4 py-16 md:px-6"
            >
              <h2 id={`${id}-title`} className="text-2xl font-semibold">
                {dict.nav[id]}
              </h2>
            </section>
          ))}
      </main>
    </>
  )
}
