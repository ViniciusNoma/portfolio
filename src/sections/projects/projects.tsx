import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import { GitHubIcon } from '@/components/ui/icons'
import { projectExtras } from '@/content/projects'
import { links } from '@/content/site'

import { getPinnedRepositories } from './github'
import { toProjectCards } from './pinned-repositories'
import { ProjectCard } from './project-card'

const linkClass =
  'inline-flex items-center gap-2 font-medium text-accent underline-offset-4 hover:underline'

/** Pinned GitHub repositories, rendered on the server at build time and on revalidation. */
export async function Projects({
  dict,
  lang,
}: {
  dict: Dictionary
  lang: Locale
}) {
  const cards = toProjectCards(
    await getPinnedRepositories(),
    projectExtras,
    lang,
  )

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="mx-auto max-w-5xl scroll-mt-16 border-t border-border px-4 py-16 md:px-6 lg:py-24"
    >
      <h2 id="projects-title" className="text-2xl font-semibold md:text-3xl">
        {dict.nav.projects}
      </h2>

      {cards.length === 0 ? (
        // No pinned repositories, no token or an API error at build time.
        <div
          data-projects-empty
          className="mt-8 rounded-lg border border-border bg-surface p-6"
        >
          <p className="text-text-muted">{dict.projects.empty}</p>
          <a
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-4 ${linkClass}`}
          >
            <GitHubIcon className="size-4" />
            {dict.projects.profileLink}
          </a>
        </div>
      ) : (
        <>
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {cards.map((card) => (
              // With 3 or 5 cards, the last one takes the whole row.
              <li key={card.name} className="md:last:odd:col-span-2">
                <ProjectCard card={card} dict={dict} lang={lang} />
              </li>
            ))}
          </ul>
          <a
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-8 ${linkClass}`}
          >
            <GitHubIcon className="size-4" />
            {dict.projects.seeAll}
          </a>
        </>
      )}
    </section>
  )
}
