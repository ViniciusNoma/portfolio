import { describe, expect, it } from 'vitest'

import { getDictionary } from '@/app/[lang]/dictionaries'
import {
  caseLanguages,
  caseMetadata,
  casePath,
  caseSubpath,
} from '@/app/[lang]/seo'

import { cases } from '../../../support/cases-fixture'

const study = cases[0]!

describe('case paths', () => {
  it('put the case below the locale', () => {
    expect(caseSubpath('some-case')).toBe('/cases/some-case')
    expect(casePath('pt', 'some-case')).toBe('/pt/cases/some-case')
  })

  it('list pt-BR, en and x-default → the English page', () => {
    expect(caseLanguages('some-case')).toEqual({
      'pt-BR': '/pt/cases/some-case',
      en: '/en/cases/some-case',
      'x-default': '/en/cases/some-case',
    })
  })
})

describe('caseMetadata', () => {
  it.each(['pt', 'en'] as const)('describes the case in %s', async (lang) => {
    const metadata = caseMetadata(await getDictionary(lang), lang, study)
    const url = `/${lang}/cases/${study.slug}`
    expect(metadata.title).toBe(`${study.title[lang]} · Vinicius Noma`)
    expect(metadata.description).toBe(study.summary[lang])
    expect(metadata.alternates).toEqual({
      canonical: url,
      languages: caseLanguages(study.slug),
    })
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      url,
      title: metadata.title,
      description: metadata.description,
    })
    expect(metadata.openGraph).not.toHaveProperty('images')
  })
})
