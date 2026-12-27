import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { getDictionary } from '@/app/[lang]/dictionaries'
import { cases } from '@/content/cases'
import { CaseCard } from '@/sections/cases/case-card'

import { cases as fixtureCases } from '../../../support/cases-fixture'

describe('CaseCard stack', () => {
  it.each(['pt', 'en'] as const)(
    '%s: lists every technology of the case, in order, under a label',
    async (lang) => {
      const dict = await getDictionary(lang)
      const study = fixtureCases[0]!
      const html = renderToStaticMarkup(CaseCard({ study, dict, lang }))
      const [list = '', items = ''] =
        html.match(/<ul data-case-stack[^>]*>(.*?)<\/ul>/) ?? []
      expect(list).toContain(`aria-label="${dict.cases.cardStack}"`)
      expect(
        [...items.matchAll(/<li[^>]*>(.*?)<\/li>/g)].map((m) => m[1]),
      ).toEqual([
        ...study.stack.map((item) => item.name),
        // Below md only.
        `+${study.stack.length - 3}`,
      ])
    },
  )

  it.each(cases.map((study) => [study.slug, study] as const))(
    '%s: keeps each name on one line',
    async (_slug, study) => {
      const dict = await getDictionary('en')
      const html = renderToStaticMarkup(CaseCard({ study, dict, lang: 'en' }))
      const items = [...html.matchAll(/<li class="([^"]*)"/g)]
      expect(items.length).toBeGreaterThanOrEqual(study.stack.length)
      for (const item of items) expect(item[1]).toContain('whitespace-nowrap')
    },
  )
})

describe('CaseCard below md', () => {
  const tool = (name: string) => ({ name, role: { pt: name, en: name } })

  /** The stack tags, split by the breakpoint class that hides each one. */
  async function renderStack(size: number) {
    const dict = await getDictionary('en')
    const names = ['A', 'B', 'C', 'D', 'E'].slice(0, size)
    const study = { ...fixtureCases[0]!, stack: names.map(tool) }
    const html = renderToStaticMarkup(CaseCard({ study, dict, lang: 'en' }))
    const tags = [...html.matchAll(/<li class="([^"]*)">(.*?)<\/li>/g)].map(
      ([, className = '', text]) => ({
        text,
        classes: className.split(' '),
      }),
    )
    return {
      mobile: tags
        .filter((tag) => !tag.classes.includes('max-md:hidden'))
        .map((tag) => tag.text),
      desktop: tags
        .filter((tag) => !tag.classes.includes('md:hidden'))
        .map((tag) => tag.text),
    }
  }

  it('shows three tags and the number of the others; all of them from md up', async () => {
    expect(await renderStack(5)).toEqual({
      mobile: ['A', 'B', 'C', '+2'],
      desktop: ['A', 'B', 'C', 'D', 'E'],
    })
  })

  it('has no "+N" tag with three tags or fewer', async () => {
    expect(await renderStack(3)).toEqual({
      mobile: ['A', 'B', 'C'],
      desktop: ['A', 'B', 'C'],
    })
  })

  it('hides the summary', async () => {
    const dict = await getDictionary('en')
    const study = fixtureCases[0]!
    const html = renderToStaticMarkup(CaseCard({ study, dict, lang: 'en' }))
    expect(html).toMatch(
      new RegExp(`<p class="[^"]*max-md:hidden[^"]*">${study.summary.en}</p>`),
    )
  })
})
