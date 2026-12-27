import { afterEach, describe, expect, it, vi } from 'vitest'

import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { cases } from '@/content/cases'

import { cases as fixtureCases } from '../../support/cases-fixture'

// No SITE_URL or Vercel variables in the test environment: the origin is localhost.
const origin = `http://localhost:${process.env.PORT ?? 3000}`

describe('robots', () => {
  it('allows every crawler and points to the sitemap', () => {
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: `${origin}/sitemap.xml`,
    })
  })
})

describe('sitemap', () => {
  it('lists both home pages first, with their hreflang alternates', () => {
    const languages = {
      'pt-BR': `${origin}/pt`,
      en: `${origin}/en`,
      'x-default': `${origin}/en`,
    }
    // The site's own cases follow them; see "with cases" below.
    expect(sitemap().slice(0, 2)).toEqual([
      { url: `${origin}/pt`, alternates: { languages } },
      { url: `${origin}/en`, alternates: { languages } },
    ])
  })

  it('lists every site case in both languages', () => {
    const urls = sitemap().map((entry) => entry.url)
    expect(urls.slice(2)).toEqual(
      cases.flatMap(({ slug }) => [
        `${origin}/pt/cases/${slug}`,
        `${origin}/en/cases/${slug}`,
      ]),
    )
  })

  describe('with cases', () => {
    afterEach(() => {
      vi.doUnmock('@/content/cases')
      vi.resetModules()
    })

    it('lists every case in both languages, after the home pages', async () => {
      vi.resetModules()
      vi.doMock('@/content/cases', () => import('../../support/cases-fixture'))
      const { default: sitemapWithCases } = await import('@/app/sitemap')
      const page = (lang: string, slug: string) =>
        `${origin}/${lang}/cases/${slug}`
      const languages = (slug: string) => ({
        'pt-BR': page('pt', slug),
        en: page('en', slug),
        'x-default': page('en', slug),
      })
      expect(sitemapWithCases().slice(2)).toEqual(
        fixtureCases.flatMap(({ slug }) => [
          { url: page('pt', slug), alternates: { languages: languages(slug) } },
          { url: page('en', slug), alternates: { languages: languages(slug) } },
        ]),
      )
    })
  })
})
