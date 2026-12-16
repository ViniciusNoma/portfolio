import { describe, expect, it } from 'vitest'

import { getDictionary, hasLocale, locales } from '@/app/[lang]/dictionaries'

import {
  aboutHighlights,
  allowedAboutNumbers,
  numbersIn,
} from '../../../support/about-numbers'

describe('dictionaries', () => {
  it('accepts only the supported locales', () => {
    expect(locales).toEqual(['pt', 'en'])
    expect(hasLocale('pt')).toBe(true)
    expect(hasLocale('en')).toBe(true)
    expect(hasLocale('es')).toBe(false)
  })

  it.each(locales)('loads the %s dictionary', async (locale) => {
    const dict = await getDictionary(locale)
    expect(dict.home.title).toBeTruthy()
  })
})

describe('about texts', () => {
  it.each(locales)(
    '%s: highlights only the three agreed numbers',
    async (locale) => {
      const { about } = await getDictionary(locale)
      const highlighted = [
        about.years.value,
        ...about.jobs.startse.highlights.map((item) => item.value),
      ]
      expect(highlighted).toEqual(aboutHighlights)
    },
  )

  it.each(locales)(
    '%s: every number comes from the experience notes',
    async (locale) => {
      const { about } = await getDictionary(locale)
      const numbers = numbersIn(JSON.stringify(about))
      expect(numbers.filter((n) => !allowedAboutNumbers.has(n))).toEqual([])
    },
  )

  it('has the same paragraphs, languages and bullets in both languages', async () => {
    const [pt, en] = await Promise.all(locales.map(getDictionary))
    const shape = ({ about }: Awaited<ReturnType<typeof getDictionary>>) => [
      about.intro.length,
      about.languageLevels.length,
      ...Object.values(about.jobs).map((job) => job.bullets.length),
    ]
    expect(shape(pt!)).toEqual(shape(en!))
  })
})

describe('stacks texts', () => {
  it('has the same keys in both languages', async () => {
    const [pt, en] = await Promise.all(locales.map(getDictionary))
    const keys = (value: unknown): unknown =>
      typeof value === 'object' && value !== null
        ? Object.fromEntries(
            Object.entries(value).map(([key, inner]) => [key, keys(inner)]),
          )
        : typeof value
    expect(keys(en!.stacks)).toEqual(keys(pt!.stacks))
  })

  it.each(locales)(
    '%s: names the eight categories of issue #7',
    async (locale) => {
      const { stacks } = await getDictionary(locale)
      expect(Object.keys(stacks.categories)).toEqual([
        'backend',
        'frontend',
        'messaging',
        'databases',
        'cloud',
        'observability',
        'testing',
        'ai',
      ])
    },
  )
})

describe('projects texts', () => {
  it.each(locales)('%s: star counts have a {count} slot', async (locale) => {
    const { projects } = await getDictionary(locale)
    expect(projects.stars.one).toContain('{count}')
    expect(projects.stars.other).toContain('{count}')
  })
})

describe('contact texts', () => {
  it('has the same keys in both languages', async () => {
    const [pt, en] = await Promise.all(locales.map(getDictionary))
    const keys = (value: unknown): unknown =>
      typeof value === 'object' && value !== null
        ? Object.fromEntries(
            Object.entries(value).map(([key, inner]) => [key, keys(inner)]),
          )
        : typeof value
    expect(keys(en!.contact)).toEqual(keys(pt!.contact))
  })

  it.each(locales)(
    '%s: messages that point to the e-mail have an {email} slot',
    async (locale) => {
      const { form } = (await getDictionary(locale)).contact
      for (const text of [
        form.noScript,
        form.errors.sendFailed,
        form.errors.rateLimited,
      ]) {
        expect(text).toContain('{email}')
      }
    },
  )
})

describe('footer and not-found texts', () => {
  it('has the same keys in both languages', async () => {
    const [pt, en] = await Promise.all(locales.map(getDictionary))
    for (const section of ['footer', 'notFound'] as const) {
      expect(Object.keys(en![section])).toEqual(Object.keys(pt![section]))
    }
  })
})
