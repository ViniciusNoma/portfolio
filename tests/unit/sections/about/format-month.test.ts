import { describe, expect, it } from 'vitest'

import { formatMonth } from '@/sections/about/format-month'

describe('formatMonth', () => {
  it('writes the short month and the year in Portuguese', () => {
    expect(formatMonth('2025-07', 'pt-BR')).toBe('jul 2025')
    expect(formatMonth('2020-02', 'pt-BR')).toBe('fev 2020')
  })

  it('writes the short month and the year in English', () => {
    expect(formatMonth('2025-07', 'en')).toBe('Jul 2025')
    expect(formatMonth('2020-02', 'en')).toBe('Feb 2020')
  })

  it('does not shift the month with the time zone', () => {
    expect(formatMonth('2021-01', 'en')).toBe('Jan 2021')
    expect(formatMonth('2021-12', 'en')).toBe('Dec 2021')
  })
})
