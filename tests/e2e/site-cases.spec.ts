import { expect, test } from '@playwright/test'

import { cases } from '@/content/cases'

// The real cases, checked on a deployed site only (BASE_URL): the local build renders the
// fixture instead (E2E_CASES_FIXTURE in playwright.config.ts).
test.skip(!process.env.BASE_URL, 'runs against a deployed site')

const latam = cases.find((study) => study.slug === 'latam-payment-rails')

const diagramLabel = { pt: 'Diagrama', en: 'Diagram' } as const
const heroButton = { pt: 'Ver cases técnicos', en: 'See case studies' } as const

for (const lang of ['pt', 'en'] as const) {
  test(`${lang}: the hero button opens the LATAM payment rails case`, async ({
    page,
  }) => {
    await page.goto(`/${lang}`)
    await page.getByRole('link', { name: heroButton[lang] }).click()
    await expect(page).toHaveURL(
      new RegExp(`/${lang}/cases/latam-payment-rails$`),
    )
  })

  test(`${lang}: the LATAM payment rails case is the first card on the home page`, async ({
    page,
  }) => {
    await page.goto(`/${lang}`)
    await expect(
      page.locator('#cases article').first().getByRole('heading'),
    ).toHaveText(latam!.title[lang])
  })

  test(`${lang}: the LATAM payment rails page shows the diagram's text`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/cases/latam-payment-rails`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      latam!.title[lang],
    )
    await expect(page.locator('[data-case-diagram]')).toBeAttached()
    await expect(page.locator('figure figcaption')).toContainText(
      `${diagramLabel[lang]}: ${latam!.diagram!.description[lang]}`,
    )
  })
}
