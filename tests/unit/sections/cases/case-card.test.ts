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
      ).toEqual(study.stack.map((item) => item.name))
    },
  )

  it.each(cases.map((study) => [study.slug, study] as const))(
    '%s: keeps each name on one line',
    async (_slug, study) => {
      const dict = await getDictionary('en')
      const html = renderToStaticMarkup(CaseCard({ study, dict, lang: 'en' }))
      const items = [...html.matchAll(/<li class="([^"]*)"/g)]
      expect(items).toHaveLength(study.stack.length)
      for (const item of items) expect(item[1]).toContain('whitespace-nowrap')
    },
  )
})
