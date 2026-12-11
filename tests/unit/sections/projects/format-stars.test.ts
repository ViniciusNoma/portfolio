import { describe, expect, it } from 'vitest'

import en from '@/app/[lang]/dictionaries/en.json'
import pt from '@/app/[lang]/dictionaries/pt.json'
import { formatStars } from '@/sections/projects/format-stars'

describe('formatStars', () => {
  it('uses the singular for one star', () => {
    expect(formatStars(1, 'en', en.projects.stars)).toBe('1 star')
    expect(formatStars(1, 'pt', pt.projects.stars)).toBe('1 estrela')
  })

  it('uses the plural and the locale digits otherwise', () => {
    expect(formatStars(12, 'en', en.projects.stars)).toBe('12 stars')
    expect(formatStars(1234, 'en', en.projects.stars)).toBe('1,234 stars')
    expect(formatStars(1234, 'pt', pt.projects.stars)).toBe('1.234 estrelas')
  })
})
