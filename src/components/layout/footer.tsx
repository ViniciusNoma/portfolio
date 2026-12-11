import type { Dictionary } from '@/app/[lang]/dictionaries'
import { GitHubIcon, LinkedInIcon } from '@/components/ui/icons'
import { links } from '@/content/site'

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

/**
 * "© year name", profile icons and the link to this site's code. The year is read when the
 * page renders: at build time, then at each revalidation, so the page stays static.
 */
export function Footer({ dict }: { dict: Dictionary }) {
  const year = new Date().getFullYear()
  const profiles = [
    { href: links.github, label: dict.footer.github, Icon: GitHubIcon },
    { href: links.linkedin, label: dict.footer.linkedin, Icon: LinkedInIcon },
  ]

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 py-8 text-center text-sm text-text-muted md:flex-row md:justify-between md:gap-6 md:px-6 md:text-left">
        <p>
          © {year} {dict.person.name}
        </p>
        <ul aria-label={dict.footer.socialLabel} className="flex gap-2">
          {profiles.map(({ href, label, Icon }) => (
            <li key={href}>
              <a
                href={href}
                aria-label={label}
                {...external}
                className="inline-flex size-11 items-center justify-center rounded-md hover:bg-surface hover:text-text motion-safe:transition-colors motion-safe:duration-150"
              >
                <Icon />
              </a>
            </li>
          ))}
        </ul>
        <a
          href={links.repository}
          {...external}
          className="rounded-sm underline underline-offset-4 hover:text-text motion-safe:transition-colors motion-safe:duration-150"
        >
          {dict.footer.sourceCode}
        </a>
      </div>
    </footer>
  )
}
