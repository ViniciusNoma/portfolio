import { expect, test, type Locator, type Page } from '@playwright/test'

import en from '../../src/app/[lang]/dictionaries/en.json' with { type: 'json' }
import pt from '../../src/app/[lang]/dictionaries/pt.json' with { type: 'json' }
import { stackCategories, stacks } from '../../src/content/stacks'
import { contrastRatio, palette } from '../support/contrast'

const dictionaries = { pt, en }
const levels = ['daily', 'usedBefore'] as const

const section = (page: Page) => page.locator('section#stacks')
const item = (page: Page, name: string) =>
  section(page).locator(`[data-stack="${name}"]`)

/** `rgb(r, g, b)` of a `#rrggbb` colour, as `getComputedStyle` returns it. */
function rgb(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) =>
    parseInt(hex.slice(start, start + 2), 16),
  )
  return `rgb(${r}, ${g}, ${b})`
}

/** `#rrggbb` of a computed `rgb(...)` colour. */
function hex(color: string) {
  const channels = color.match(/\d+/g)!.slice(0, 3).map(Number)
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

const colorOf = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).color)

async function box(locator: Locator) {
  const rect = await locator.boundingBox()
  expect(rect).not.toBeNull()
  return rect!
}

for (const lang of ['pt', 'en'] as const) {
  const dict = dictionaries[lang]

  test.describe(`${lang}: Stacks`, () => {
    test('shows the eight categories with Daily and Used before', async ({
      page,
    }) => {
      await page.goto(`/${lang}`)
      const stacksSection = section(page)
      await expect(
        stacksSection.getByRole('heading', { level: 2, name: dict.nav.stacks }),
      ).toBeVisible()
      await expect(stacksSection.getByRole('heading', { level: 3 })).toHaveText(
        stackCategories.map((c) => dict.stacks.categories[c]),
      )

      for (const category of stackCategories) {
        const block = stacksSection.locator(
          `[data-stacks-category="${category}"]`,
        )
        for (const level of levels) {
          const group = block.locator(`[data-stacks-level="${level}"]`)
          await expect(group.getByRole('heading', { level: 4 })).toHaveText(
            dict.stacks[level],
          )
          await expect(group.locator('[data-stack]')).toHaveText(
            stacks
              .filter((s) => s.category === category && s.level === level)
              .map((s) =>
                s.detail
                  ? `${s.name}(${dict.stacks.details[s.detail]})`
                  : s.name,
              ),
          )
        }
      }
    })
  })
}

test.describe('logos', () => {
  test('are inline SVGs hidden from screen readers, with the name visible', async ({
    page,
  }) => {
    await page.goto('/en')
    for (const stack of stacks) {
      const entry = item(page, stack.name)
      await expect(entry).toBeVisible()
      await expect(entry).toContainText(stack.name)
      await expect(entry.locator('svg')).toHaveCount(stack.slug ? 1 : 0)
    }
    const svgs = section(page).locator('svg')
    await expect(svgs).toHaveCount(stacks.filter((s) => s.slug).length)
    for (const svg of await svgs.all()) {
      await expect(svg).toHaveAttribute('aria-hidden', 'true')
    }
    // Nothing is loaded from a file, a sprite or a CDN.
    await expect(section(page).locator('img, image, use, object')).toHaveCount(
      0,
    )
  })

  test('the page makes no request outside its own origin', async ({
    page,
    baseURL,
  }) => {
    const external: string[] = []
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (url.protocol !== 'data:' && url.origin !== baseURL)
        external.push(request.url())
    })
    await page.goto('/en', { waitUntil: 'networkidle' })
    await section(page).scrollIntoViewIfNeeded()
    expect(external).toEqual([])
  })
})

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme colours`, () => {
    test.use({ colorScheme: theme, reducedMotion: 'reduce' })

    test('Daily logos use text, Used before logos use text-muted', async ({
      page,
    }) => {
      await page.goto('/en')
      const tokens = palette[theme]
      for (const stack of stacks) {
        if (!stack.slug) continue
        const expected =
          stack.level === 'daily' ? tokens.text! : tokens['text-muted']!
        expect(await colorOf(item(page, stack.name).locator('svg'))).toBe(
          rgb(expected),
        )
      }
    })

    test('on hover, each logo takes its brand colour at ≥ 3:1', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.goto('/en')
      const background = await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      )
      for (const stack of stacks) {
        if (!stack.slug) continue
        const entry = item(page, stack.name)
        await entry.hover()
        const color = await colorOf(entry.locator('svg'))
        expect(color, stack.name).toBe(rgb(stack.color[theme]))
        expect(
          contrastRatio(hex(color), hex(background)),
          stack.name,
        ).toBeGreaterThanOrEqual(3)
      }
    })
  })
}

test.describe('touch devices', () => {
  test.use({ hasTouch: true, isMobile: true, reducedMotion: 'reduce' })

  test('keep the logos monochrome (no hover colour)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto('/en')
    expect(
      await page.evaluate(() => matchMedia('(hover: hover)').matches),
    ).toBe(false)
    const react = item(page, 'React')
    await react.hover()
    expect(await colorOf(react.locator('svg'))).toBe(rgb(palette.light.text!))
  })
})

test.describe('Stacks layout', () => {
  const categoryBoxes = (page: Page) =>
    Promise.all(
      stackCategories.map((c) =>
        box(section(page).locator(`[data-stacks-category="${c}"]`)),
      ),
    )

  /** Number of categories on the first row. */
  async function perRow(page: Page) {
    const boxes = await categoryBoxes(page)
    return boxes.filter((b) => Math.abs(b.y - boxes[0]!.y) < 1).length
  }

  test('375px: categories stacked, logos in four columns', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto('/en')
    const boxes = await categoryBoxes(page)
    for (const [index, current] of boxes.entries()) {
      if (index === 0) continue
      const previous = boxes[index - 1]!
      expect(current.x).toBe(previous.x)
      expect(current.y).toBeGreaterThanOrEqual(previous.y + previous.height)
    }
    // Frontend has four Daily logos: one row of four.
    const row = await Promise.all(
      ['React', 'Next.js', 'Vue', 'Nuxt'].map((name) => box(item(page, name))),
    )
    for (const [index, current] of row.entries()) {
      expect(current.y).toBe(row[0]!.y)
      if (index > 0)
        expect(current.x).toBeGreaterThanOrEqual(
          row[index - 1]!.x + row[index - 1]!.width,
        )
    }
    // A fifth logo starts a new row.
    const express = await box(item(page, 'Express'))
    const graphql = await box(item(page, 'GraphQL'))
    expect(graphql.y).toBe(express.y)
    const node = await box(item(page, 'Node.js'))
    expect(express.x).toBe(node.x)
  })

  test('768px: two categories per row', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/en')
    expect(await perRow(page)).toBe(2)
  })

  test('1280px: four categories per row, two rows', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/en')
    expect(await perRow(page)).toBe(4)
    const boxes = await categoryBoxes(page)
    expect(new Set(boxes.map((b) => Math.round(b.y))).size).toBe(2)
  })

  for (const width of [375, 768, 1280]) {
    test(`${width}px: no name overflows its cell or the page`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/pt')
      const overflowing = await section(page)
        .locator('[data-stack]')
        .evaluateAll((items) =>
          items
            .filter((item) => item.scrollWidth > item.clientWidth)
            .map((item) => item.getAttribute('data-stack')),
        )
      expect(overflowing).toEqual([])
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width)
    })
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the Stacks section still shows every stack', async ({ page }) => {
    await page.goto('/pt')
    await expect(section(page).locator('[data-stack]')).toHaveCount(
      stacks.length,
    )
    await expect(item(page, 'NATS').locator('svg')).toBeVisible()
  })
})
