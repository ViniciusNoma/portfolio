import { describe, expect, it } from 'vitest'

import { locales } from '@/app/[lang]/dictionaries'
import { projectExtras } from '@/content/projects'

describe('projects content', () => {
  it.each(Object.entries(projectExtras))(
    '%s has every text in both languages',
    (_, extra) => {
      const texts = [
        extra.description,
        extra.problemSolution?.problem,
        extra.problemSolution?.solution,
        extra.highlight?.label,
      ].filter((text) => text !== undefined)
      for (const text of texts) {
        for (const locale of locales) expect(text[locale].trim()).not.toBe('')
      }
      if (extra.highlight) expect(extra.highlight.value).toMatch(/\d/)
    },
  )

  it('is keyed by GitHub repository names', () => {
    for (const name of Object.keys(projectExtras)) {
      expect(name).toMatch(/^[A-Za-z0-9._-]+$/)
    }
  })
})
