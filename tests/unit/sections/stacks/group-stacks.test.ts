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
  it('keeps the category order and puts Daily before Used before', () => {
    const grouped = groupStacks(stacks)
    expect(grouped.map((group) => group.category)).toEqual(stackCategories)
    for (const { groups } of grouped) {
      expect(groups.map((group) => group.level)).toEqual([
        'daily',
        'usedBefore',
      ])
    }
  })

  it('leaves out a level with no stacks, so its subtitle is not rendered', () => {
    const grouped = groupStacks([
      stack('A', 'backend', 'daily'),
      stack('B', 'frontend', 'usedBefore'),
    ])
    expect(grouped).toEqual([
      {
        category: 'backend',
        groups: [{ level: 'daily', stacks: [stack('A', 'backend', 'daily')] }],
      },
      {
        category: 'frontend',
        groups: [
          {
            level: 'usedBefore',
            stacks: [stack('B', 'frontend', 'usedBefore')],
          },
        ],
      },
    ])
  })
})
