import { expect, test } from '@playwright/test'

// The class must already be on <html> in the first paint, before any app JavaScript runs.
async function classBeforeAppScripts(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        ;(window as unknown as { __initialDark: boolean }).__initialDark =
          document.documentElement.classList.contains('dark')
      },
      { once: true },
    )
  })
  return () =>
    page.evaluate(
      () => (window as unknown as { __initialDark: boolean }).__initialDark,
    )
}

test.describe('dark system theme', () => {
  test.use({ colorScheme: 'dark' })

  test('applies .dark before paint and keeps it on reload', async ({
    page,
  }) => {
    const initialDark = await classBeforeAppScripts(page)
    await page.goto('/en')
    expect(await initialDark()).toBe(true)
    await page.reload()
    expect(await initialDark()).toBe(true)
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  })

  test('a stored light choice wins over the system', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'light'))
    await page.goto('/en')
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
  })
})

test.describe('light system theme', () => {
  test.use({ colorScheme: 'light' })

  test('a stored dark choice survives reload', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
    const initialDark = await classBeforeAppScripts(page)
    await page.goto('/en')
    expect(await initialDark()).toBe(true)
    await page.reload()
    expect(await initialDark()).toBe(true)
  })
})
