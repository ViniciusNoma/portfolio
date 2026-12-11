import { describe, expect, it } from 'vitest'

import { getDictionary, hasLocale, locales } from '@/app/[lang]/dictionaries'

describe('dictionaries', () => {
  it('accepts only the supported locales', () => {
    expect(locales).toEqual(['pt', 'en'])
    expect(hasLocale('pt')).toBe(true)
    expect(hasLocale('en')).toBe(true)
    expect(hasLocale('es')).toBe(false)
  })

  it.each(locales)('loads the %s dictionary', async (locale) => {
    const dict = await getDictionary(locale)
    expect(dict.home.title).toBeTruthy()
  })
})
