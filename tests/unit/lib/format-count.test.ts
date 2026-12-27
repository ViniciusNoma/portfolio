import { describe, expect, it } from 'vitest'

import en from '@/app/[lang]/dictionaries/en.json'
import pt from '@/app/[lang]/dictionaries/pt.json'
import { formatCount } from '@/lib/format-count'

describe('formatCount', () => {
  it('uses the singular for one star', () => {
    expect(formatCount(1, 'en', en.projects.stars)).toBe('1 star')
    expect(formatCount(1, 'pt', pt.projects.stars)).toBe('1 estrela')
  })

  it('uses the plural and the locale digits otherwise', () => {
    expect(formatCount(12, 'en', en.projects.stars)).toBe('12 stars')
    expect(formatCount(1234, 'en', en.projects.stars)).toBe('1,234 stars')
    expect(formatCount(1234, 'pt', pt.projects.stars)).toBe('1.234 estrelas')
  })
})
