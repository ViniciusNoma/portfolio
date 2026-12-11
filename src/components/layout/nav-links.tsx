'use client'

import { useEffect, useState } from 'react'

import { readActiveSection } from './active-section'

export interface NavLink {
  id: string
  href: string
  label: string
}

const thresholds = Array.from({ length: 21 }, (_, step) => step / 20)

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
    // Any change in how much of a section shows means the reading line may have moved.
    const observer = new IntersectionObserver(update, { threshold: thresholds })
    for (const id of ids) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    update()
    return () => observer.disconnect()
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
