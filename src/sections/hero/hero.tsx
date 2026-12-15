import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import { casePath } from '@/app/[lang]/seo'
import { GitHubIcon, LinkedInIcon, MailIcon } from '@/components/ui/icons'
import { cases } from '@/content/cases'
import { links, openToWork } from '@/content/site'

import { HeroCases } from './hero-cases'

export function Hero({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  // The first case is the strongest evidence for payments and backend roles (issue #36).
  const mainCase = cases[0]
  const socials = [
    { href: links.github, label: dict.hero.github, Icon: GitHubIcon },
    { href: links.linkedin, label: dict.hero.linkedin, Icon: LinkedInIcon },
    { href: `mailto:${links.email}`, label: dict.hero.email, Icon: MailIcon },
  ]

  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-24 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] lg:gap-x-16"
    >
      <div>
        {openToWork && (
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-sm font-medium text-text-muted">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-success"
            />
            {dict.hero.openToWork}
          </p>
        )}
        <h1
          id="hero-title"
          className="mt-6 text-4xl font-semibold tracking-tight md:text-6xl"
        >
          {dict.person.name}
        </h1>
        {/* The role stays in English on both pages. */}
        <p
          lang="en"
          className="mt-3 text-xl font-medium text-accent md:text-2xl"
        >
          {dict.person.role}
        </p>
        <p className="mt-1 text-xl font-medium md:text-2xl">
          {dict.hero.tagline}
        </p>
        <p className="mt-4 max-w-xl text-lg text-text-muted">
          {dict.hero.intro}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          {mainCase && (
            <a
              href={casePath(lang, mainCase.slug)}
              className="inline-flex h-11 items-center rounded-md bg-accent px-5 font-medium text-accent-fg underline-offset-4 hover:underline"
            >
              {dict.hero.seeCases}
            </a>
          )}
          <a
            href="#contact"
            className="inline-flex h-11 items-center rounded-md border border-border-input px-5 font-medium hover:bg-surface motion-safe:transition-colors motion-safe:duration-150"
          >
            {dict.hero.getInTouch}
          </a>
        </div>
      </div>

      {/* Beside the text on desktop; between the buttons and the profiles below `lg`. */}
      {mainCase && (
        <div className="mt-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center">
          <HeroCases dict={dict} lang={lang} />
        </div>
      )}

      <ul
        aria-label={dict.hero.socialLabel}
        className="mt-8 flex gap-2 self-start"
      >
        {socials.map(({ href, label, Icon }) => (
          <li key={href}>
            <a
              href={href}
              aria-label={label}
              {...(href.startsWith('http')
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
              className="inline-flex size-11 items-center justify-center rounded-md text-text-muted hover:bg-surface hover:text-text motion-safe:transition-colors motion-safe:duration-150"
            >
              <Icon />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
