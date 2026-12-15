'use client'

import { useEffect, useState } from 'react'

import { readActiveSection } from './active-section'

export interface NavLink {
  id: string
  href: string
  label: string
}

/** Section anchors; the one being read gets `aria-current="true"`. */
export function NavLinks({
  links,
  className = '',
}: {
  links: NavLink[]
  className?: string
}) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const ids = links.map((link) => link.id)
    const update = () => setActive(readActiveSection(ids))
    // Not an IntersectionObserver: it only reports when the visible share of a section
    // crosses a threshold, so it can miss the last pixels of a smooth scroll. Scroll events
    // fire at most once per frame, and React skips the render when the section is the same.
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [links])

  return (
    <ul className={className}>
      {links.map((link) => (
        <li key={link.id}>
          <a
            href={link.href}
            aria-current={active === link.id ? 'true' : undefined}
            className="rounded-sm text-text-muted underline-offset-8 hover:text-text aria-[current=true]:text-accent aria-[current=true]:underline aria-[current=true]:decoration-2 motion-safe:transition-colors motion-safe:duration-150"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
