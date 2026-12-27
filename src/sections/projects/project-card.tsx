import Image from 'next/image'

import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'
import { ExternalLinkIcon, GitHubIcon, StarIcon } from '@/components/ui/icons'
import { formatCount } from '@/lib/format-count'

import type { ProjectCard as Card } from './pinned-repositories'

const buttonClass =
  'inline-flex h-10 items-center gap-2 rounded-md border border-border-input px-4 text-sm font-medium hover:bg-surface motion-safe:transition-colors motion-safe:duration-150'

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

export function ProjectCard({
  card,
  dict,
  lang,
}: {
  card: Card
  dict: Dictionary
  lang: Locale
}) {
  const titleId = `project-${card.name}`

  return (
    <article
      aria-labelledby={titleId}
      data-project={card.name}
      className="flex h-full flex-col overflow-hidden rounded-lg border border-border"
    >
      {card.imageUrl && (
        <div className="relative aspect-[2/1] border-b border-border bg-surface">
          {/* Decorative: the card's name and description say what the image shows. */}
          <Image
            src={card.imageUrl}
            alt=""
            fill
            sizes="(min-width: 64rem) 32rem, (min-width: 48rem) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-4 p-5 md:p-6">
        <h3 id={titleId} className="text-lg font-semibold break-words">
          {card.name}
        </h3>

        {card.description && (
          <p className="text-text-muted">{card.description}</p>
        )}

        {card.problemSolution && (
          <dl className="grid gap-2 text-sm">
            <div>
              <dt className="font-medium">{dict.projects.problem}</dt>
              <dd className="text-text-muted">
                {card.problemSolution.problem}
              </dd>
            </div>
            <div>
              <dt className="font-medium">{dict.projects.solution}</dt>
              <dd className="text-text-muted">
                {card.problemSolution.solution}
              </dd>
            </div>
          </dl>
        )}

        {card.highlight && (
          <p data-project-highlight className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-accent">
              {card.highlight.value}
            </span>
            <span className="text-sm text-text-muted">
              {card.highlight.label}
            </span>
          </p>
        )}

        {(card.language || card.stars) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-muted">
            {card.language && (
              <p data-project-language className="flex items-center gap-2">
                {card.language.color && (
                  <span
                    aria-hidden
                    className="size-3 rounded-full"
                    style={{ backgroundColor: card.language.color }}
                  />
                )}
                <span className="sr-only">{dict.projects.language} </span>
                {card.language.name}
              </p>
            )}
            {card.stars && (
              <p data-project-stars className="flex items-center gap-1">
                <StarIcon className="size-4" />
                {formatCount(card.stars, lang, dict.projects.stars)}
              </p>
            )}
          </div>
        )}

        {card.topics.length > 0 && (
          <ul
            aria-label={dict.projects.topics}
            className="flex flex-wrap gap-2"
          >
            {card.topics.map((topic) => (
              <li
                key={topic}
                className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-xs text-text-muted"
              >
                {topic}
              </li>
            ))}
          </ul>
        )}

        {card.links.length > 0 && (
          <div data-project-links className="text-sm">
            <p id={`${titleId}-links`} className="font-medium">
              {dict.projects.inspect}
            </p>
            <ul
              aria-labelledby={`${titleId}-links`}
              className="mt-1 flex flex-wrap gap-x-5 gap-y-1"
            >
              {card.links.map((link) => (
                <li key={link.kind}>
                  <a
                    href={link.url}
                    {...external}
                    className="inline-flex min-h-8 items-center gap-1.5 text-accent underline-offset-4 hover:underline"
                  >
                    {dict.projects.links[link.kind]}
                    <span className="sr-only"> {card.name}</span>
                    <ExternalLinkIcon className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* The buttons sit at the bottom, so cards in a row line them up. */}
        <div className="mt-auto flex flex-wrap gap-3 pt-2">
          <a href={card.url} {...external} className={buttonClass}>
            <GitHubIcon className="size-4" />
            {dict.projects.code}
            <span className="sr-only"> {card.name}</span>
          </a>
          {card.demoUrl && (
            <a href={card.demoUrl} {...external} className={buttonClass}>
              <ExternalLinkIcon className="size-4" />
              {dict.projects.demo}
              <span className="sr-only"> {card.name}</span>
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
