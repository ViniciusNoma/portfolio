import { describe, expect, it } from 'vitest'

import { locales } from '@/app/[lang]/dictionaries'
import { cases, type CaseStudy } from '@/content/cases'

import { cases as fixtureCases } from '../../support/cases-fixture'

function expectComplete(study: CaseStudy) {
  const texts = [
    study.title,
    study.company,
    study.period,
    study.summary,
    study.result.text,
    study.result.highlight?.label,
    study.decision.choice,
    study.diagram?.description,
    ...study.stack.map((item) => item.role),
  ].filter((text) => text !== undefined)
  const paragraphs = [
    study.constraint,
    study.myPart,
    study.decision.options,
    study.decision.why,
    study.outcome,
    study.limits,
  ].filter((block) => block !== undefined)

  for (const locale of locales) {
    for (const text of texts) expect(text[locale].trim()).not.toBe('')
    for (const block of paragraphs) {
      expect(block[locale].length).toBeGreaterThan(0)
      for (const paragraph of block[locale])
        expect(paragraph.trim()).not.toBe('')
    }
  }
  expect(study.stack.length).toBeGreaterThan(0)
  for (const item of study.stack) expect(item.name.trim()).not.toBe('')
  if (study.result.highlight) expect(study.result.highlight.value).toMatch(/\d/)
}

// The fixture runs through the same checks, so they are exercised before the first case.
describe.each([
  ['site', cases],
  ['fixture', fixtureCases],
] as const)('%s cases', (_, list) => {
  it.each(list.map((study) => [study.slug, study] as const))(
    '%s has every field in both languages',
    (_slug, study) => expectComplete(study),
  )

  it('have unique, URL-safe slugs', () => {
    const slugs = list.map((study) => study.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  })
})

it('the fixture has at least two cases, so "next case" is covered', () => {
  expect(fixtureCases.length).toBeGreaterThanOrEqual(2)
})

// The order of the spec (issue #31), changed in #56: certificates third, fiscal fourth;
// card data protection (#60) and the articles page (#61) added last.
it('the site cases are in the order of the home page', () => {
  expect(cases.map((study) => study.slug)).toEqual([
    'latam-payment-rails',
    'webhook-idempotency',
    'certificate-issuing',
    'fiscal-compliance-v2-api',
    'card-data-protection',
    'articles-page-static',
  ])
})
