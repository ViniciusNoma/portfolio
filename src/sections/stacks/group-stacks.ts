import {
  stackCategories,
  type Stack,
  type StackCategory,
  type StackLevel,
} from '@/content/stacks'

export interface StackCategoryGroup {
  category: StackCategory
  stacks: Stack[]
}

/**
 * The stacks of one level, split by category in display order. A category with no stacks in
 * that level is left out, so it gets no empty row.
 */
export function groupStacks(
  stacks: readonly Stack[],
  level: StackLevel,
  categories: readonly StackCategory[] = stackCategories,
): StackCategoryGroup[] {
  return categories
    .map((category) => ({
      category,
      stacks: stacks.filter(
        (stack) => stack.category === category && stack.level === level,
      ),
    }))
    .filter((group) => group.stacks.length > 0)
}
