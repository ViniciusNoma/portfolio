import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.doUnmock('@/content/cases')
  vi.resetModules()
})

describe('visibleSectionIds', () => {
  it('hides Cases while there is no case', async () => {
    vi.doMock('@/content/cases', () => ({ cases: [] }))
    const { visibleSectionIds } = await import('@/content/site')
    expect(visibleSectionIds).toEqual([
      'about',
      'stacks',
      'projects',
      'contact',
    ])
  })

  it('puts Cases first once there is a case', async () => {
    vi.doMock('@/content/cases', () => import('../../support/cases-fixture'))
    const { visibleSectionIds } = await import('@/content/site')
    expect(visibleSectionIds).toEqual([
      'cases',
      'about',
      'stacks',
      'projects',
      'contact',
    ])
  })
})
