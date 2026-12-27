import { describe, expect, it, vi } from 'vitest'

import { locales } from '@/app/[lang]/dictionaries'
import { generateStaticParams } from '@/app/[lang]/cases/[slug]/page'
import { cases } from '@/content/cases'

vi.mock('@/content/cases', () => import('../../../../support/cases-fixture'))

describe('case page generateStaticParams', () => {
  it('with the locales of the layout, covers every locale × slug', () => {
    const pages = locales.flatMap((lang) =>
      generateStaticParams().map((params) => `/${lang}/cases/${params.slug}`),
    )
    expect(pages).toEqual([
      ...['pt', 'en'].flatMap((lang) =>
        ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta'].map(
          (name) => `/${lang}/cases/fixture-${name}`,
        ),
      ),
    ])
    expect(pages).toHaveLength(locales.length * cases.length)
  })
})
