import { describe, expect, it } from 'vitest'

import robots from '@/app/robots'
import sitemap from '@/app/sitemap'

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
  it('lists both home pages with their hreflang alternates', () => {
    const languages = {
      'pt-BR': `${origin}/pt`,
      en: `${origin}/en`,
      'x-default': `${origin}/en`,
    }
    expect(sitemap()).toEqual([
      { url: `${origin}/pt`, alternates: { languages } },
      { url: `${origin}/en`, alternates: { languages } },
    ])
  })
})
