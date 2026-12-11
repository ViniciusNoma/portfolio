import { expect, test } from '@playwright/test'

test.use({ javaScriptEnabled: false })

test('anchors work without JavaScript', async ({ page }) => {
  await page.goto('/en')
  await page
    .locator('[data-site-header]')
    .getByRole('link', { name: 'Projects' })
    .click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.locator('#projects')).toBeInViewport()
})

test('desktop: the résumé menu becomes two links side by side', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/pt')
  const header = page.locator('[data-site-header]')
  await expect(header.getByRole('button', { name: 'Currículo' })).toBeHidden()
  const pt = header.getByRole('link', { name: 'Português (PDF)' })
  const en = header.getByRole('link', { name: 'English (PDF)' })
  await expect(pt).toBeVisible()
  await expect(en).toBeVisible()
  const [ptBox, enBox] = [await pt.boundingBox(), await en.boundingBox()]
  expect(ptBox!.y).toBe(enBox!.y)
  expect(ptBox!.x).toBeLessThan(enBox!.x)
  // The theme toggle needs JavaScript, so it is not shown.
  await expect(header.getByRole('button', { name: 'Tema escuro' })).toBeHidden()
})

test('mobile: the menu becomes a visible list of links', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/en')
  const header = page.locator('[data-site-header]')
  await expect(header.getByRole('button', { name: 'Open menu' })).toBeHidden()
  const summary = header.locator('summary')
  await expect(summary).toBeVisible()
  await summary.click()
  const projects = header.getByRole('link', { name: 'Projects' })
  await expect(projects).toBeVisible()
  await expect(header.getByRole('link', { name: /^PT/ })).toBeVisible()
  await expect(
    header.getByRole('link', { name: 'English (PDF)' }),
  ).toBeVisible()
  await projects.click()
  await expect(page).toHaveURL(/#projects$/)
})
