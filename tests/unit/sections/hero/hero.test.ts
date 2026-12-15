import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import en from '@/app/[lang]/dictionaries/en.json'
import pt from '@/app/[lang]/dictionaries/pt.json'
import type { CaseStudy } from '@/content/cases'

import { cases as fixture } from '../../../support/cases-fixture'

const dictionaries = { pt, en }

afterEach(() => {
  vi.doUnmock('@/content/cases')
  vi.resetModules()
})

/** The hero's markup; `cases` replaces the real ones. */
async function renderHero(lang: 'pt' | 'en', cases?: readonly CaseStudy[]) {
  if (cases) vi.doMock('@/content/cases', () => ({ cases }))
  const { Hero } = await import('@/sections/hero/hero')
  return renderToStaticMarkup(Hero({ dict: dictionaries[lang], lang }))
}

const caseLinks = (html: string) =>
  [...html.matchAll(/href="(\/[^"]*\/cases\/[^"]*)"/g)].map((match) => match[1])

describe('Hero', () => {
  for (const lang of ['pt', 'en'] as const) {
    it(`${lang}: the main button opens the LATAM payment rails case`, async () => {
      const html = await renderHero(lang)
      expect(html).toMatch(
        new RegExp(
          `<a href="/${lang}/cases/latam-payment-rails"[^>]*>${dictionaries[lang].hero.seeCases}</a>`,
        ),
      )
      expect(html).not.toContain('#projects')
    })
  }

  it('links to the first case only, however many there are', async () => {
    const html = await renderHero('en', fixture)
    expect(fixture.length).toBeGreaterThan(1)
    expect(caseLinks(html)).toEqual([`/en/cases/${fixture[0]!.slug}`])
  })

  it('has no case button while there is no case', async () => {
    const html = await renderHero('en', [])
    expect(caseLinks(html)).toEqual([])
    expect(html).toContain(en.hero.getInTouch)
  })
})
