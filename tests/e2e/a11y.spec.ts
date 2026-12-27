import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { cases as siteCases } from '@/content/cases'

import { cases as fixtureCases } from '../support/cases-fixture'

// On a deployed site (BASE_URL) these are the real cases; the local build renders the
// fixture (E2E_CASES_FIXTURE in playwright.config.ts), where the cases after the second are
// copies of it.
const caseSlugs = (
  process.env.BASE_URL ? siteCases : fixtureCases.slice(0, 2)
).map((study) => study.slug)

async function expectNoViolations(page: Page) {
  // Contrast is checked on the final colours, not halfway through a fade-in.
  await page.evaluate(() =>
    Promise.all(
      // A cancelled animation rejects `finished`: it is over all the same.
      document
        .getAnimations()
        .map((animation) => animation.finished.catch(() => {})),
    ),
  )
  const results = await new AxeBuilder({ page })
    .withTags([
      'wcag2a',
      'wcag2aa',
      'wcag21a',
      'wcag21aa',
      'wcag22aa',
      'best-practice',
    ])
    .analyze()
  expect(results.violations).toEqual([])
}

for (const colorScheme of ['light', 'dark'] as const) {
  for (const lang of ['pt', 'en'] as const) {
    test.describe(`${colorScheme} theme, ${lang}`, () => {
      test.use({ colorScheme })

      for (const width of [375, 768, 1280]) {
        test(`no axe violations at ${width}px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 800 })
          await page.goto(`/${lang}`)
          await expectNoViolations(page)
        })
      }

      for (const width of [375, 768, 1280]) {
        test(`no axe violations at ${width}px with every case shown`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 800 })
          await page.goto(`/${lang}`)
          await page.locator('#cases summary').click()
          await expect(page.locator('#cases details')).toHaveAttribute('open')
          await expectNoViolations(page)
        })
      }

      for (const width of [375, 1280]) {
        test(`no axe violations at ${width}px with Used before open`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 800 })
          await page.goto(`/${lang}`)
          const usedBefore = page.locator('#stacks details')
          await usedBefore.locator('summary').click()
          await expect(usedBefore).toHaveAttribute('open')
          await expectNoViolations(page)
        })
      }

      test('no axe violations with the mobile menu open', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 800 })
        await page.goto(`/${lang}`)
        await page
          .locator('[data-site-header] button[aria-haspopup="dialog"]')
          .click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await expectNoViolations(page)
      })

      test('no axe violations with the résumé menu open', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 })
        await page.goto(`/${lang}`)
        await page
          .locator('[data-site-header] button[aria-haspopup="menu"]')
          .click()
        await expect(page.getByRole('menu')).toBeVisible()
        await expectNoViolations(page)
      })
    })
  }
}

for (const colorScheme of ['light', 'dark'] as const) {
  for (const lang of ['pt', 'en'] as const) {
    for (const slug of caseSlugs) {
      test.describe(`${colorScheme} theme, ${lang} case ${slug}`, () => {
        test.use({ colorScheme })

        for (const width of [375, 768, 1280]) {
          test(`no axe violations at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: 800 })
            const response = await page.goto(`/${lang}/cases/${slug}`)
            expect(response?.status()).toBe(200)
            await expectNoViolations(page)
          })
        }
      })
    }
  }
}

for (const colorScheme of ['light', 'dark'] as const) {
  for (const path of ['/pt/anything', '/en/anything', '/es']) {
    test.describe(`${colorScheme} theme, 404 at ${path}`, () => {
      test.use({ colorScheme })

      for (const width of [375, 768, 1280]) {
        test(`no axe violations at ${width}px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 800 })
          const response = await page.goto(path)
          expect(response?.status()).toBe(404)
          await expectNoViolations(page)
        })
      }
    })
  }
}
