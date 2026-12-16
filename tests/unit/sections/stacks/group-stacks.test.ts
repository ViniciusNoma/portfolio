import { describe, expect, it } from 'vitest'

import { stackCategories, stacks, type Stack } from '@/content/stacks'
import { groupStacks } from '@/sections/stacks/group-stacks'

const stack = (
  name: string,
  category: Stack['category'],
  level: Stack['level'],
): Stack => ({
  name,
  category,
  level,
  slug: null,
  color: null,
})

describe('groupStacks', () => {
  it.each(['daily', 'usedBefore'] as const)(
    '%s: keeps the category order and only the stacks of that level',
    (level) => {
      const grouped = groupStacks(stacks, level)
      expect(grouped.map((group) => group.category)).toEqual(stackCategories)
      expect(grouped.flatMap((group) => group.stacks)).toEqual(
        stacks.filter((stack) => stack.level === level),
      )
    },
  )

  it('leaves out a category with no stacks in the level, so it gets no empty row', () => {
    const daily = stack('A', 'backend', 'daily')
    const usedBefore = stack('B', 'frontend', 'usedBefore')
    expect(groupStacks([daily, usedBefore], 'daily')).toEqual([
      { category: 'backend', stacks: [daily] },
    ])
    expect(groupStacks([daily, usedBefore], 'usedBefore')).toEqual([
      { category: 'frontend', stacks: [usedBefore] },
    ])
  })
})
