export interface SectionTop {
  id: string
  /** Distance from the top of the viewport, in px. */
  top: number
}

/**
 * The section being read: the last one whose top has passed `line` (just below the
 * fixed header). At the bottom of the page the last section wins, even if it is short.
 * Returns `null` above the first section (the hero).
 */
export function pickActiveSection(
  sections: readonly SectionTop[],
  line: number,
  atBottom: boolean,
): string | null {
  if (sections.length === 0) return null
  if (atBottom) return sections.at(-1)!.id
  let active: string | null = null
  for (const section of sections) {
    if (section.top <= line) active = section.id
  }
  return active
}

/** Reads the page and returns the id of the section being read. */
export function readActiveSection(ids: readonly string[]): string | null {
  const header = document.querySelector<HTMLElement>('[data-site-header]')
  const line = (header?.offsetHeight ?? 0) + 16
  const sections = ids.flatMap((id) => {
    const element = document.getElementById(id)
    return element ? [{ id, top: element.getBoundingClientRect().top }] : []
  })
  const root = document.documentElement
  const atBottom =
    root.scrollTop > 0 &&
    Math.ceil(window.innerHeight + root.scrollTop) >= root.scrollHeight - 2
  return pickActiveSection(sections, line, atBottom)
}
