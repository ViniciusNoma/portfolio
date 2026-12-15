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
  return renderToStaticMarkup(Hero({ dict: dictionaries[lang] }))
}

describe('Hero', () => {
  for (const lang of ['pt', 'en'] as const) {
    it(`${lang}: the main button goes to the Cases section`, async () => {
      const html = await renderHero(lang, fixture)
      expect(html).toMatch(
        new RegExp(
          `<a href="#cases"[^>]*>${dictionaries[lang].hero.seeCases}</a>`,
        ),
      )
      // The section lists the cases: the hero does not repeat them.
      expect(html).not.toContain('/cases/')
      expect(html).not.toContain('#projects')
    })
  }

  it('has no case button while there is no case', async () => {
    const html = await renderHero('en', [])
    expect(html).not.toContain('#cases')
    expect(html).toContain(en.hero.getInTouch)
  })
})
