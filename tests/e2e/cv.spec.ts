import { readFile } from 'node:fs/promises'

import { expect, test, type Locator, type Page } from '@playwright/test'

import en from '@/app/[lang]/dictionaries/en.json' with { type: 'json' }
import pt from '@/app/[lang]/dictionaries/pt.json' with { type: 'json' }

const dictionaries = { pt, en }
const langs = ['pt', 'en'] as const

/** Clicks a résumé link and checks the saved file: its name and that it is a PDF. */
async function expectPdfDownload(page: Page, link: Locator, file: string) {
  const started = page.waitForEvent('download')
  await link.click()
  const download = await started
  expect(download.suggestedFilename()).toBe(file)
  // A 404 fails here: `path()` rejects when the download did not finish.
  const content = await readFile(await download.path())
  expect(content.subarray(0, 5).toString('latin1')).toBe('%PDF-')
}

for (const lang of langs) {
  const dict = dictionaries[lang]

  test.describe(`résumé PDFs from /${lang}`, () => {
    for (const cv of langs) {
      const file = `vinicius-noma-fullstack-${cv}.pdf`

      test(`${file} is served as a PDF`, async ({ request }) => {
        const response = await request.get(`/cv/${file}`)
        expect(response.status()).toBe(200)
        expect(response.headers()['content-type']).toBe('application/pdf')
      })

      test(`the header menu downloads ${file}`, async ({ page }) => {
        await page.goto(`/${lang}`)
        await page
          .locator('[data-site-header]')
          .getByRole('button', { name: dict.cv.button })
          .click()
        const link = page.getByRole('menuitem', { name: dict.cv[cv] })
        await expectPdfDownload(page, link, file)
      })

      test(`the mobile menu downloads ${file}`, async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 740 })
        await page.goto(`/${lang}`)
        await page.getByRole('button', { name: dict.mobileMenu.open }).click()
        const link = page
          .getByRole('dialog')
          .getByRole('link', { name: dict.cv[cv] })
        await expectPdfDownload(page, link, file)
      })

      test(`Contact downloads ${file}`, async ({ page }) => {
        await page.goto(`/${lang}`)
        const link = page
          .locator('#contact')
          .getByRole('link', { name: dict.cv[cv] })
        await expectPdfDownload(page, link, file)
      })
    }
  })
}
