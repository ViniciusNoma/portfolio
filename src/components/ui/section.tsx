import type { ReactNode } from 'react'

/**
 * A section of the home page: width, spacing and the line on top. The `id` is also the
 * address of the menu link. The title inside must have the id `<id>-title`, which gives
 * the section its accessible name.
 */
export function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto max-w-5xl scroll-mt-16 border-t border-border px-4 py-16 md:px-6 lg:py-24"
    >
      {children}
    </section>
  )
}

/** The title of a `Section`. */
export function SectionTitle({
  id,
  children,
}: {
  id: string
  children: ReactNode
}) {
  return (
    <h2 id={id} className="text-2xl font-semibold md:text-3xl">
      {children}
    </h2>
  )
}
