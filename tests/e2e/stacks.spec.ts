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

const usedBefore = (page: Page) => section(page).locator('details')
const summary = (page: Page) => usedBefore(page).locator('summary')
/** The row of a category in one level. */
const row = (page: Page, level: string, category: string) =>
  section(page)
    .locator(`[data-stacks-category="${category}"]`)
    .filter({ has: page.locator(`[data-stacks-level="${level}"]`) })
const categoriesOf = (level: string) =>
  stackCategories.filter((category) =>
    stacks.some((s) => s.category === category && s.level === level),
  )

async function openUsedBefore(page: Page) {
  await summary(page).click()
  await expect(usedBefore(page)).toHaveAttribute('open')
}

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
    test('shows Daily, with Used before closed below it', async ({ page }) => {
      await page.goto(`/${lang}`)
      const stacksSection = section(page)
      await expect(
        stacksSection.getByRole('heading', { level: 2, name: dict.nav.stacks }),
      ).toBeVisible()
      await expect(usedBefore(page)).not.toHaveAttribute('open')
      await expect(
        summary(page).getByText(dict.stacks.usedBefore, { exact: true }),
      ).toBeVisible()
      // The closed line names a few stacks; open, the rows already do.
      const preview = summary(page).getByText(
        { pt: 'AWS, Kafka, Go e mais 19', en: 'AWS, Kafka, Go and 19 more' }[
          lang
        ],
      )
      await expect(preview).toBeVisible()
      for (const stack of stacks) {
        await expect(item(page, stack.name)).toBeVisible({
          visible: stack.level === 'daily',
        })
      }
      await openUsedBefore(page)
      await expect(preview).toBeHidden()
    })

    test('lists the stacks of each level by category', async ({ page }) => {
      await page.goto(`/${lang}`)
      await openUsedBefore(page)
      // Heading order: section, then level, then category.
      await expect(
        section(page)
          .locator('h2, h3, h4')
          .evaluateAll((headings) =>
            headings.map((h) => `${h.tagName} ${h.textContent}`),
          ),
      ).resolves.toEqual([
        `H2 ${dict.nav.stacks}`,
        ...levels.flatMap((level) => [
          `H3 ${dict.stacks[level]}`,
          ...categoriesOf(level).map((c) => `H4 ${dict.stacks.categories[c]}`),
        ]),
      ])
      for (const level of levels) {
        for (const category of categoriesOf(level)) {
          const list = row(page, level, category).getByRole('list', {
            name: dict.stacks[level],
          })
          await expect(list.locator('[data-stack]')).toHaveText(
            stacks
              .filter((s) => s.category === category && s.level === level)
              .map((s) =>
                s.detail
                  ? `${s.name} (${dict.stacks.details[s.detail]})`
                  : s.name,
              ),
          )
        }
      }
    })
  })
}

test.describe('Used before with the keyboard', () => {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`${theme} theme`, () => {
      test.use({ colorScheme: theme })

      test('opens and closes, with the focus ring on the summary', async ({
        page,
      }) => {
        await page.goto('/en')
        await summary(page).focus()
        // A key press makes the focus a keyboard focus (:focus-visible).
        await page.keyboard.press('Enter')
        await expect(usedBefore(page)).toHaveAttribute('open')
        await expect(item(page, 'Kafka')).toBeVisible()
        await expect(summary(page)).toBeFocused()
        await expect(summary(page)).toHaveCSS(
          'outline',
          `2px solid ${rgb(palette[theme].focus!)}`,
        )
        await expect(summary(page)).toHaveCSS('outline-offset', '2px')
        await page.keyboard.press('Space')
        await expect(usedBefore(page)).not.toHaveAttribute('open')
        await expect(item(page, 'Kafka')).toBeHidden()
      })
    })
  }
})

test.describe('logos', () => {
  test('are inline SVGs hidden from screen readers, with the name visible', async ({
    page,
  }) => {
    await page.goto('/en')
    await openUsedBefore(page)
    for (const stack of stacks) {
      const entry = item(page, stack.name)
      await expect(entry).toBeVisible()
      await expect(entry).toContainText(stack.name)
      await expect(entry.locator('svg')).toHaveCount(stack.slug ? 1 : 0)
    }
    const svgs = section(page).locator('[data-stack] svg')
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
      await openUsedBefore(page)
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
      await openUsedBefore(page)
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
  for (const width of [375, 768, 1280]) {
    test(`${width}px: one full-width row per category, stacked`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/en')
      await openUsedBefore(page)
      const boxes = await Promise.all(
        levels.flatMap((level) =>
          categoriesOf(level).map((c) => box(row(page, level, c))),
        ),
      )
      for (const [index, current] of boxes.entries()) {
        expect(current.width).toBe(boxes[0]!.width)
        if (index === 0) continue
        const previous = boxes[index - 1]!
        expect(current.x).toBe(previous.x)
        expect(current.y).toBeGreaterThanOrEqual(previous.y + previous.height)
      }
    })
  }

  test('1280px: closed, the section is shorter than before issue #38', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    for (const lang of ['pt', 'en']) {
      await page.goto(`/${lang}`)
      // It was 853 px with both levels in view.
      expect((await box(section(page))).height).toBeLessThan(760)
    }
  })

  test('375px: the category name sits above its stacks', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto('/en')
    await openUsedBefore(page)
    for (const level of levels) {
      const block = row(page, level, 'backend')
      const title = await box(block.getByRole('heading', { level: 4 }))
      const list = await box(block.getByRole('list'))
      expect(list.y).toBeGreaterThanOrEqual(title.y + title.height)
    }
  })

  for (const width of [768, 1280]) {
    test(`${width}px: the category name sits left of its stacks`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/en')
      await openUsedBefore(page)
      for (const level of levels) {
        for (const category of categoriesOf(level)) {
          const block = row(page, level, category)
          const title = await box(block.getByRole('heading', { level: 4 }))
          const list = await box(block.getByRole('list'))
          expect(list.x).toBeGreaterThanOrEqual(title.x + title.width)
          expect(Math.abs(list.y - title.y)).toBeLessThan(8)
        }
      }
    })
  }

  test('1280px: each category fits on one line', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/en')
    await openUsedBefore(page)
    for (const level of levels) {
      for (const category of categoriesOf(level)) {
        const tops = await row(page, level, category)
          .locator('[data-stack]')
          .evaluateAll((items) =>
            items.map((item) => Math.round(item.getBoundingClientRect().top)),
          )
        expect(new Set(tops).size, `${level} ${category}`).toBe(1)
      }
    }
  })

  for (const width of [375, 768, 1280]) {
    test(`${width}px: no name overflows its row or the page`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/pt')
      await openUsedBefore(page)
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

  test('Daily is visible; Used before opens and closes', async ({ page }) => {
    await page.goto('/pt')
    await expect(item(page, 'NATS').locator('svg')).toBeVisible()
    await expect(item(page, 'Kafka')).toBeHidden()
    await summary(page).click()
    await expect(item(page, 'Kafka').locator('svg')).toBeVisible()
    await summary(page).click()
    await expect(item(page, 'Kafka')).toBeHidden()
  })
})
