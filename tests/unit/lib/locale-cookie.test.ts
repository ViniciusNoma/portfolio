import { describe, expect, it } from 'vitest'

import { LOCALE_COOKIE, localeCookie, localeHref } from '@/lib/locale-cookie'

describe('localeCookie', () => {
  it('stores the locale in NEXT_LOCALE for one year, site-wide', () => {
    expect(LOCALE_COOKIE).toBe('NEXT_LOCALE')
    expect(localeCookie('en')).toBe(
      'NEXT_LOCALE=en; Path=/; Max-Age=31536000; SameSite=Lax',
    )
  })
})

describe('localeHref', () => {
  it('keeps the current section', () => {
    expect(localeHref('en', 'projects')).toBe('/en#projects')
  })

  it('goes to the top when no section is active', () => {
    expect(localeHref('pt', null)).toBe('/pt')
  })

  it('keeps the page below the locale', () => {
    expect(localeHref('pt', null, '/cases/some-case')).toBe(
      '/pt/cases/some-case',
    )
  })
})
