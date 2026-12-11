import * as simpleIcons from 'simple-icons'
import { describe, expect, it } from 'vitest'

import { stackCategories, stacks } from '@/content/stacks'
import { icons } from '@/sections/stacks/icons'

import { contrastRatio, palette, type Theme } from '../../support/contrast'

const themes = ['light', 'dark'] as const satisfies Theme[]
/** Logos sit on `bg`; `surface` is checked too, so a card background stays possible. */
const backgrounds = ['bg', 'surface'] as const

const names = (category: string, level: string) =>
  stacks
    .filter((stack) => stack.category === category && stack.level === level)
    .map((stack) => stack.name)

describe('stacks content', () => {
  it('has the eight categories of issue #7, in order', () => {
    expect(stackCategories).toEqual([
      'backend',
      'frontend',
      'messaging',
      'databases',
      'cloud',
      'observability',
      'testing',
      'ai',
    ])
  })

  it.each([
    [
      'backend',
      ['Node.js', 'NestJS', 'TypeScript'],
      ['Express', 'Go', 'PHP', 'GraphQL'],
    ],
    ['frontend', ['React', 'Next.js', 'Vue', 'Nuxt'], ['React Native', 'Sass']],
    ['messaging', ['NATS'], ['Kafka', 'AWS SQS']],
    ['databases', ['PostgreSQL', 'Redis'], ['MySQL', 'MongoDB', 'Cassandra']],
    [
      'cloud',
      ['Docker', 'GitHub Actions', 'Kubernetes', 'Vercel'],
      ['AWS', 'Azure'],
    ],
    [
      'observability',
      ['Grafana'],
      ['New Relic', 'AWS CloudWatch', 'OpenTelemetry'],
    ],
    [
      'testing',
      ['Vitest', 'Jest'],
      ['Playwright', 'React Testing Library', 'Testcontainers'],
    ],
    [
      'ai',
      ['Claude Code', 'Cursor', 'GitHub Copilot'],
      ['LangChain', 'OpenAI', 'Pinecone'],
    ],
  ])(
    '%s lists exactly the stacks of issue #7',
    (category, daily, usedBefore) => {
      expect(names(category, 'daily')).toEqual(daily)
      expect(names(category, 'usedBefore')).toEqual(usedBefore)
    },
  )

  it('qualifies Kubernetes and AWS as in issue #7', () => {
    const details = stacks
      .filter((stack) => stack.detail)
      .map(({ name, detail }) => [name, detail])
    expect(details).toEqual([
      ['Kubernetes', 'operationalUse'],
      ['AWS', 'awsServices'],
    ])
  })

  it('shows only the name when no icon set has the logo', () => {
    expect(
      stacks.filter((stack) => !stack.slug).map((stack) => stack.name),
    ).toEqual([
      'AWS SQS',
      'AWS CloudWatch',
      'Testcontainers',
      'OpenAI',
      'Pinecone',
    ])
  })
})

describe('stack icons', () => {
  it('every slug has an icon, and every icon is used', () => {
    const used = new Set(stacks.flatMap((stack) => stack.slug ?? []))
    expect([...used].sort()).toEqual(Object.keys(icons).sort())
  })

  it('Simple Icons logos match the package entry of the same slug', () => {
    const bySlug = new Map(
      Object.values(simpleIcons).map((icon) => [icon.slug, icon]),
    )
    for (const [slug, icon] of Object.entries(icons)) {
      if (icon.source !== 'simple-icons') continue
      const entry = bySlug.get(slug)
      expect(entry, slug).toBeDefined()
      expect(icon).toMatchObject({
        title: entry!.title,
        hex: entry!.hex,
        path: entry!.path,
      })
    }
  })

  it('only AWS, Azure and Playwright come from Devicon', () => {
    const devicon = Object.entries(icons)
      .filter(([, icon]) => icon.source === 'devicon')
      .map(([slug]) => slug)
    expect(devicon).toEqual(['amazonwebservices', 'azure', 'playwright'])
  })
})

describe('stack colours (contrast ≥ 3:1)', () => {
  it.each(themes)('%s: logos at rest use text and text-muted', (theme) => {
    for (const token of ['text', 'text-muted']) {
      for (const background of backgrounds) {
        expect(
          contrastRatio(palette[theme][token]!, palette[theme][background]!),
        ).toBeGreaterThanOrEqual(3)
      }
    }
  })

  for (const theme of themes) {
    for (const stack of stacks) {
      if (!stack.slug) continue
      it(`${theme}: ${stack.name} on hover`, () => {
        const color = stack.color[theme]
        for (const background of backgrounds) {
          expect(
            contrastRatio(color, palette[theme][background]!),
          ).toBeGreaterThanOrEqual(3)
        }
        // The official colour is kept whenever it passes; a variant only when it does not.
        const official = `#${icons[stack.slug].hex}`
        const officialPasses = backgrounds.every(
          (background) =>
            contrastRatio(official, palette[theme][background]!) >= 3,
        )
        if (officialPasses)
          expect(color.toUpperCase()).toBe(official.toUpperCase())
      })
    }
  }
})
