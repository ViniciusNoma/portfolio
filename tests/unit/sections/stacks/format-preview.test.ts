import { describe, expect, it } from 'vitest'

import { getDictionary } from '@/app/[lang]/dictionaries'
import { stacks, usedBeforePreview } from '@/content/stacks'
import { formatPreview } from '@/sections/stacks/format-preview'

describe('formatPreview', () => {
  const usedBefore = stacks.filter((stack) => stack.level === 'usedBefore')

  it('only names stacks of the Used before level', () => {
    const names = usedBefore.map((stack) => stack.name)
    for (const name of usedBeforePreview) expect(names).toContain(name)
  })

  it.each([
    ['pt', 'AWS, Kafka, Go e mais 19'],
    ['en', 'AWS, Kafka, Go and 19 more'],
  ] as const)(
    '%s: names some stacks and counts the rest',
    async (lang, text) => {
      const dict = await getDictionary(lang)
      expect(
        formatPreview(
          usedBeforePreview,
          usedBefore.length,
          dict.stacks.usedBeforePreview,
        ),
      ).toBe(text)
    },
  )
})
