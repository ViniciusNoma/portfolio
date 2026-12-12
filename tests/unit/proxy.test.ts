import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import { config, notFoundPath, proxy, resolveLocale } from '@/proxy'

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

const matches = (url: string) =>
  unstable_doesMiddlewareMatch({ config, url, nextConfig: {} })

describe('proxy matcher', () => {
  it.each([
    '/',
    '/es',
    '/pt/anything',
    '/en/a/b',
    '/pt/page-not-found',
    '/es/opengraph-image',
    '/pt/opengraph-image/extra',
  ])('runs on %s', (path) => {
    expect(matches(path)).toBe(true)
  })

  it.each([
    '/pt',
    '/en',
    '/pt/opengraph-image',
    '/en/opengraph-image',
    '/_next/static/chunks/app.js',
    '/_next/image',
    '/_vercel/insights/view',
    '/cv/vinicius-noma-fullstack-en.pdf',
    '/favicon.ico',
    '/robots.txt',
  ])('skips %s', (path) => {
    expect(matches(path)).toBe(false)
  })
})

const request = (path: string, acceptLanguage?: string) =>
  new NextRequest(new URL(path, 'http://localhost'), {
    headers: acceptLanguage ? { 'accept-language': acceptLanguage } : {},
  })

describe('proxy', () => {
  it('redirects / to the resolved locale', () => {
    const response = proxy(request('/', 'pt-BR'))
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost/pt')
  })

  it.each([
    ['/pt/anything', undefined, 'pt'],
    ['/en/a/b', 'pt-BR', 'en'],
    ['/es', undefined, 'en'],
    ['/es', 'pt-BR', 'pt'],
  ] as const)(
    'rewrites %s (Accept-Language %s) to the %s 404 page',
    (path, acceptLanguage, locale) => {
      const response = proxy(request(path, acceptLanguage))
      expect(response.status).toBe(404)
      expect(response.headers.get('x-middleware-rewrite')).toBe(
        `http://localhost${notFoundPath(locale)}`,
      )
    },
  )
})
