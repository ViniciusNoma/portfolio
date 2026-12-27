import { expect, test } from '@playwright/test'

import { cases } from '@/content/cases'

// The real cases, checked on a deployed site only (BASE_URL): the local build renders the
// fixture instead (E2E_CASES_FIXTURE in playwright.config.ts).
test.skip(!process.env.BASE_URL, 'runs against a deployed site')

const copy = {
  pt: {
    heroButton: 'Ver cases técnicos',
    readCase: 'Ler o case',
    diagram: 'Diagrama',
    next: 'Próximo case',
  },
  en: {
    heroButton: 'See case studies',
    readCase: 'Read the case',
    diagram: 'Diagram',
    next: 'Next case',
  },
} as const

for (const lang of ['pt', 'en'] as const) {
  test(`${lang}: the hero button goes to the Cases section`, async ({
    page,
  }) => {
    await page.goto(`/${lang}`)
    await page.getByRole('link', { name: copy[lang].heroButton }).click()
    await expect(page).toHaveURL(new RegExp(`/${lang}#cases$`))
  })

  test(`${lang}: the home page has one card per case, in order`, async ({
    page,
  }) => {
    await page.goto(`/${lang}`)
    // The cases after the fourth sit behind "see more".
    const visible = page.locator('#cases article').filter({ visible: true })
    await expect(visible).toHaveCount(Math.min(cases.length, 4))
    if (cases.length > 4) await page.locator('#cases summary').click()
    await expect(visible).toHaveCount(cases.length)
    const cards = page.locator('#cases article')
    await expect(cards.getByRole('heading', { level: 3 })).toHaveText(
      cases.map((study) => study.title[lang]),
    )
    for (const [index, study] of cases.entries()) {
      const card = cards.nth(index)
      await expect(card).toContainText(study.summary[lang])
      await expect(card.locator('[data-case-result]')).toContainText(
        study.result.text[lang],
      )
      await expect(
        card.getByRole('link', {
          name: `${copy[lang].readCase}: ${study.title[lang]}`,
        }),
      ).toHaveAttribute('href', `/${lang}/cases/${study.slug}`)
    }
  })

  for (const width of [375, 768, 1280]) {
    test(`${lang}: no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      const paths = ['', ...cases.map((study) => `/cases/${study.slug}`)]
      for (const path of paths) {
        await page.goto(`/${lang}${path}`)
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        )
        expect(overflow, path).toBeLessThanOrEqual(0)
      }
    })
  }

  for (const [index, study] of cases.entries()) {
    test(`${lang}: the ${study.slug} page shows its result, its diagram's text and the next case`, async ({
      page,
    }) => {
      await page.goto(`/${lang}/cases/${study.slug}`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        study.title[lang],
      )
      const result = page.locator('[data-case-result]')
      await expect(result).toContainText(study.result.text[lang])
      if (study.result.highlight) {
        const value = result.getByText(study.result.highlight.value, {
          exact: true,
        })
        // The number and its unit stay on one line.
        const { height, lineHeight } = await value.evaluate((el) => ({
          height: el.getBoundingClientRect().height,
          lineHeight: parseFloat(getComputedStyle(el).lineHeight),
        }))
        expect(height).toBeLessThan(lineHeight * 1.5)
      }

      if (study.diagram) {
        await expect(
          page.locator(`[data-case-diagram="${study.slug}"]`),
        ).toBeVisible()
        await expect(page.locator('figure figcaption')).toContainText(
          `${copy[lang].diagram}: ${study.diagram.description[lang]}`,
        )
      } else {
        await expect(page.locator('figure')).toHaveCount(0)
      }

      // After the last case, back to the first.
      const next = cases[(index + 1) % cases.length]!
      await expect(
        page.getByRole('link', {
          name: `${copy[lang].next}: ${next.title[lang]}`,
        }),
      ).toHaveAttribute('href', `/${lang}/cases/${next.slug}`)
    })
  }
}
