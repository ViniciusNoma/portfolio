import { notFound } from 'next/navigation'

import { Header } from '@/components/layout/header'
import { SkipLink } from '@/components/layout/skip-link'
import { sectionIds } from '@/content/site'
import { About } from '@/sections/about/about'
import { Hero } from '@/sections/hero/hero'
import { Projects } from '@/sections/projects/projects'
import { Stacks } from '@/sections/stacks/stacks'

import { getDictionary, hasLocale } from './dictionaries'

// Pinned repositories refresh within an hour, without a deploy (issue #8). A literal:
// Next.js reads segment config statically.
export const revalidate = 3600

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
        <Projects dict={dict} lang={lang} />
        {/* Section shells for the header anchors; each section's issue fills its content. */}
        {sectionIds
          .filter((id) => id === 'contact')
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
