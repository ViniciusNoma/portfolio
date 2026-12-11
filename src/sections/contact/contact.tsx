import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import { CvLinks, cvLinksFor } from '@/components/layout/cv-menu'
import { GitHubIcon, LinkedInIcon, MailIcon } from '@/components/ui/icons'
import { links } from '@/content/site'

import { CopyEmailButton } from './copy-email-button'

const subheading =
  'text-sm font-semibold tracking-wide text-text-muted uppercase'
const outlineButton =
  'inline-flex h-10 items-center rounded-md border border-border-input px-3 text-sm font-medium hover:bg-surface motion-safe:transition-colors motion-safe:duration-150'
const profileLink =
  'inline-flex h-11 items-center gap-2 font-medium underline-offset-4 hover:text-accent hover:underline'

export function Contact({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const { contact } = dict

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="mx-auto max-w-5xl scroll-mt-16 border-t border-border px-4 py-16 md:px-6 lg:py-24"
    >
      <h2 id="contact-title" className="text-2xl font-semibold md:text-3xl">
        {dict.nav.contact}
      </h2>

      {/*
        DOM order is the mobile order: the form, then the links. From `md` the links take
        the left column and the form the right one.
      */}
      <div className="mt-10 grid gap-12 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-x-12 lg:gap-x-16">
        <div data-contact-links className="md:col-start-1 md:row-start-1">
          <h3 className={subheading}>{contact.email}</h3>
          <p className="mt-3 flex items-center gap-2 font-medium">
            <MailIcon className="size-5 shrink-0 text-text-muted" />
            <a
              href={`mailto:${links.email}`}
              className="break-all underline-offset-4 hover:text-accent hover:underline"
            >
              {links.email}
            </a>
          </p>
          <div className="mt-3">
            <CopyEmailButton
              email={links.email}
              label={contact.copyEmail}
              copiedLabel={contact.copied}
              className={`${outlineButton} noscript:hidden`}
            />
            {/* Without JavaScript the clipboard is out of reach: open the mail app. */}
            <a
              href={`mailto:${links.email}`}
              className={`${outlineButton} hidden noscript:inline-flex`}
            >
              {contact.copyEmail}
            </a>
          </div>

          <ul aria-label={dict.hero.socialLabel} className="mt-8 space-y-1">
            <li>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={profileLink}
              >
                <LinkedInIcon className="size-5 text-text-muted" />
                {contact.linkedin}
              </a>
            </li>
            <li>
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className={profileLink}
              >
                <GitHubIcon className="size-5 text-text-muted" />
                {contact.github}
              </a>
            </li>
          </ul>

          <h3 className={`mt-8 ${subheading}`}>{dict.cv.button}</h3>
          <CvLinks
            label={dict.cv.button}
            links={cvLinksFor(dict, lang)}
            className="mt-3 flex"
          />
        </div>
      </div>
    </section>
  )
}
