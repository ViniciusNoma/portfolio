import { expect, test } from '@playwright/test'

import { cases } from '@/content/cases'

// The real cases, checked on a deployed site only (BASE_URL): the local build renders the
// fixture instead (E2E_CASES_FIXTURE in playwright.config.ts).
test.skip(!process.env.BASE_URL, 'runs against a deployed site')

const latam = cases.find((study) => study.slug === 'latam-payment-rails')

const copy = {
  pt: { limits: 'Limites', diagram: 'Diagrama' },
  en: { limits: 'Limits', diagram: 'Diagram' },
} as const

for (const lang of ['pt', 'en'] as const) {
  test(`${lang}: the LATAM payment rails case is the first card on the home page`, async ({
    page,
  }) => {
    await page.goto(`/${lang}`)
    await expect(
      page.locator('#cases article').first().getByRole('heading'),
    ).toHaveText(latam!.title[lang])
  })

  test(`${lang}: the LATAM payment rails page shows the limits and the diagram's text`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/cases/latam-payment-rails`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      latam!.title[lang],
    )
    const limits = page.getByRole('region', { name: copy[lang].limits })
    for (const paragraph of latam!.limits![lang])
      await expect(limits).toContainText(paragraph)
    await expect(page.locator('[data-case-diagram]')).toBeAttached()
    await expect(page.locator('figure figcaption')).toContainText(
      `${copy[lang].diagram}: ${latam!.diagram!.description[lang]}`,
    )
  })
}
