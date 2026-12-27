import { readdirSync, readFileSync } from 'node:fs'

import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import en from '@/app/[lang]/dictionaries/en.json'
import pt from '@/app/[lang]/dictionaries/pt.json'

import { cases as fixture } from '../../../support/cases-fixture'

const dictionaries = { pt, en }

afterEach(() => {
  vi.doUnmock('@/content/cases')
  vi.resetModules()
})

/** The section's markup with the first `count` cases of the fixture. */
async function renderCases(lang: 'pt' | 'en', count: number) {
  vi.resetModules()
  vi.doMock('@/content/cases', () => ({ cases: fixture.slice(0, count) }))
  const { Cases } = await import('@/sections/cases/cases')
  return renderToStaticMarkup(Cases({ dict: dictionaries[lang], lang }))
}

const slugsIn = (html: string) =>
  [...html.matchAll(/data-case="([^"]*)"/g)].map((match) => match[1])

describe('Cases section', () => {
  it.each([1, 4])('has no control with %i case(s)', async (count) => {
    const html = await renderCases('en', count)
    expect(html).not.toContain('<details')
    expect(slugsIn(html)).toHaveLength(count)
  })

  it('shows four cases and keeps the others, in order, in a closed <details>', async () => {
    const html = await renderCases('en', 6)
    const [visible = '', hidden = ''] = html.split('<details')
    const slugs = fixture.map((study) => study.slug)
    expect(slugsIn(visible)).toEqual(slugs.slice(0, 4))
    expect(slugsIn(hidden)).toEqual(slugs.slice(4))
    expect(html).not.toMatch(/<details[^>]* open/)
  })

  it.each([
    ['pt', 5, 'Ver mais 1 case', 'Ver menos'],
    ['pt', 6, 'Ver mais 2 cases', 'Ver menos'],
    ['en', 5, 'See 1 more case', 'See less'],
    ['en', 6, 'See 2 more cases', 'See less'],
  ] as const)(
    '%s, %i cases: the control says how many are hidden',
    async (lang, count, more, less) => {
      const summary = (await renderCases(lang, count)).match(
        /<summary[^>]*>(.*?)<\/summary>/,
      )?.[1]
      expect(summary).toContain(`>${more}</span>`)
      expect(summary).toContain(`>${less}</span>`)
    },
  )

  it('is made of Server Components only (no "use client")', () => {
    const folder = new URL('../../../../src/sections/cases/', import.meta.url)
    const files = readdirSync(folder)
    expect(files).toContain('cases.tsx')
    for (const file of files) {
      const source = readFileSync(new URL(file, folder), 'utf8')
      expect(source, file).not.toMatch(/^\s*['"]use client['"]/m)
    }
  })
})
