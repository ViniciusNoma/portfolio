import { describe, expect, it } from 'vitest'

import { pickActiveSection } from '@/components/layout/active-section'

const sections = [
  { id: 'about', top: 500 },
  { id: 'stacks', top: 1200 },
  { id: 'projects', top: 1900 },
  { id: 'contact', top: 2600 },
]

const scrolledBy = (offset: number) =>
  sections.map((section) => ({ ...section, top: section.top - offset }))

describe('pickActiveSection', () => {
  it('returns null while the hero is on screen', () => {
    expect(pickActiveSection(sections, 80, false)).toBeNull()
  })

  it('returns the last section whose top passed the line', () => {
    expect(pickActiveSection(scrolledBy(500 - 64), 80, false)).toBe('about')
    expect(pickActiveSection(scrolledBy(1300), 80, false)).toBe('stacks')
    expect(pickActiveSection(scrolledBy(1900 - 64), 80, false)).toBe('projects')
  })

  it('returns the last section at the bottom of the page', () => {
    expect(pickActiveSection(scrolledBy(2300), 80, true)).toBe('contact')
  })

  it('returns null when there are no sections', () => {
    expect(pickActiveSection([], 80, true)).toBeNull()
  })
})
