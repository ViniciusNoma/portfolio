import {
  stackCategories,
  type Stack,
  type StackCategory,
  type StackLevel,
} from '@/content/stacks'

const levels: readonly StackLevel[] = ['daily', 'usedBefore']

export interface StackGroup {
  level: StackLevel
  stacks: Stack[]
}

export interface StackCategoryGroups {
  category: StackCategory
  /** Only the levels that have stacks: an empty group gets no subtitle. */
  groups: StackGroup[]
}

/** Splits the stacks by category, in grid order, and each category by level. */
export function groupStacks(
  stacks: readonly Stack[],
  categories: readonly StackCategory[] = stackCategories,
): StackCategoryGroups[] {
  return categories
    .map((category) => ({
      category,
      groups: levels
        .map((level) => ({
          level,
          stacks: stacks.filter(
            (stack) => stack.category === category && stack.level === level,
          ),
        }))
        .filter((group) => group.stacks.length > 0),
    }))
    .filter((category) => category.groups.length > 0)
}
