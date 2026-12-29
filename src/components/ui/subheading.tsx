import type { ReactNode } from 'react'

/** A small uppercase heading. `as` sets the level; `className` is for margins. */
export function Subheading({
  as: Tag = 'h3',
  id,
  className = '',
  children,
}: {
  as?: 'h2' | 'h3'
  id?: string
  className?: string
  children: ReactNode
}) {
  return (
    <Tag
      id={id}
      className={`text-sm font-semibold tracking-wide text-text-muted uppercase ${className}`}
    >
      {children}
    </Tag>
  )
}
