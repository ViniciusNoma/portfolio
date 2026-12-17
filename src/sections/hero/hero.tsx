import Image from 'next/image'

import type { Dictionary } from '@/app/[lang]/dictionaries'
import profilePhoto from '@/assets/profile-photo.jpg'
import { GitHubIcon, LinkedInIcon, MailIcon } from '@/components/ui/icons'
import { cases } from '@/content/cases'
import { links, openToWork } from '@/content/site'

export function Hero({ dict }: { dict: Dictionary }) {
  const socials = [
    { href: links.github, label: dict.hero.github, Icon: GitHubIcon },
    { href: links.linkedin, label: dict.hero.linkedin, Icon: LinkedInIcon },
    { href: `mailto:${links.email}`, label: dict.hero.email, Icon: MailIcon },
  ]

  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-20"
    >
      {/* On mobile the photo sits next to the badge, above the name; from `md` up, the badge
          goes on top and the photo beside the name. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-6 md:gap-x-6">
        <Image
          src={profilePhoto}
          alt={dict.hero.photoAlt}
          width={96}
          height={96}
          sizes="(min-width: 48rem) 96px, 72px"
          loading="eager"
          className="size-18 rounded-full border border-border object-cover md:row-start-2 md:size-24 dark:border-border-input"
        />
        {openToWork && (
          <p className="inline-flex items-center gap-2 justify-self-start rounded-full border border-border bg-surface px-3 py-1 text-sm font-medium text-text-muted md:col-span-2 md:row-start-1">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-success"
            />
            {dict.hero.openToWork}
          </p>
        )}
        <div className="col-span-2 md:col-span-1 md:col-start-2 md:row-start-2">
          <h1
            id="hero-title"
            className="text-4xl font-semibold tracking-tight md:text-6xl"
          >
            {dict.person.name}
          </h1>
          {/* The role stays in English on both pages. */}
          <p
            lang="en"
            className="mt-3 text-xl font-medium text-accent md:mt-2 md:text-2xl"
          >
            {dict.person.role}
          </p>
          <p className="mt-1 text-xl font-medium md:text-2xl">
            {dict.hero.tagline}
          </p>
        </div>
      </div>

      <p className="mt-6 max-w-3xl text-lg text-text-muted">
        {dict.hero.intro}
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        {/* With several cases, the visitor picks one: the strongest comes first in the list. */}
        {cases.length > 0 && (
          <a
            href="#cases"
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

      <ul aria-label={dict.hero.socialLabel} className="mt-8 flex gap-2">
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
