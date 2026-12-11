import { describe, expect, it } from 'vitest'

import { resolveLocale } from '@/proxy'

describe('resolveLocale', () => {
  it('prefers a valid NEXT_LOCALE cookie over Accept-Language', () => {
    expect(resolveLocale('en', 'pt-BR,pt;q=0.9')).toBe('en')
  })

  it('ignores an unsupported cookie value', () => {
    expect(resolveLocale('es', 'pt-BR')).toBe('pt')
  })

  it('matches Accept-Language', () => {
    expect(resolveLocale(undefined, 'pt-BR,pt;q=0.9,en;q=0.8')).toBe('pt')
    expect(resolveLocale(undefined, 'en-US,en;q=0.9')).toBe('en')
  })

  it('falls back to English', () => {
    expect(resolveLocale(undefined, 'es-ES,es;q=0.9')).toBe('en')
    expect(resolveLocale(undefined, null)).toBe('en')
    expect(resolveLocale(undefined, '*')).toBe('en')
    expect(resolveLocale(undefined, 'not a tag!!')).toBe('en')
  })
})
