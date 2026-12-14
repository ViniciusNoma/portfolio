'use client'

import type { MouseEvent } from 'react'

import { localeHref, rememberLocale } from '@/lib/locale-cookie'

import { readActiveSection } from './active-section'

export interface LanguageOption {
  locale: string
  /** Short label shown in the bar ("PT"). */
  label: string
  /** Full name, added for assistive technology ("PT (Português)"). */
  name: string
  htmlLang: string
}

/**
 * "PT | EN". The current language is marked and is not a link. `path` is the page below the
 * locale (`/cases/<slug>`); on the home page it is empty and the section being read is kept.
 */
export function LanguageSwitcher({
  label,
  current,
  options,
  sectionIds,
  path = '',
}: {
  label: string
  current: string
  options: LanguageOption[]
  sectionIds: readonly string[]
  path?: string
}) {
  function onClick(event: MouseEvent<HTMLAnchorElement>, locale: string) {
    // Remember the choice for `/` (read by proxy.ts) and keep the section being read.
    rememberLocale(locale)
    if (path) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.location.assign(localeHref(locale, readActiveSection(sectionIds)))
  }

  return (
    <ul aria-label={label} className="flex items-center text-sm font-medium">
      {options.map((option, index) => (
        <li key={option.locale} className="flex items-center">
          {index > 0 && (
            <span aria-hidden="true" className="px-1.5 text-text-muted">
              |
            </span>
          )}
          {option.locale === current ? (
            <span
              aria-current="true"
              lang={option.htmlLang}
              className="px-1 text-accent"
            >
              {option.label}
              <span className="sr-only"> ({option.name})</span>
            </span>
          ) : (
            <a
              href={localeHref(option.locale, null, path)}
              hrefLang={option.htmlLang}
              lang={option.htmlLang}
              onClick={(event) => onClick(event, option.locale)}
              className="rounded-sm px-1 text-text-muted hover:text-text motion-safe:transition-colors motion-safe:duration-150"
            >
              {option.label}
              <span className="sr-only"> ({option.name})</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
