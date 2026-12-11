import { expect, test } from '@playwright/test'

test.describe('browser in Spanish', () => {
  test.use({ locale: 'es-ES' })

  test('/ opens /en', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL('/en')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })
})

test.describe('browser in Portuguese', () => {
  test.use({ locale: 'pt-BR' })

  test('/ opens /pt', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL('/pt')
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Portfólio de Vinicius Noma',
    )
  })

  test('cookie NEXT_LOCALE=en wins over the browser language', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      { name: 'NEXT_LOCALE', value: 'en', url: baseURL },
    ])
    await page.goto('/')
    await expect(page).toHaveURL('/en')
  })
})

test('/ redirects with 307', async ({ request }) => {
  const response = await request.get('/', {
    headers: { 'accept-language': 'pt-BR' },
    maxRedirects: 0,
  })
  expect(response.status()).toBe(307)
  expect(response.headers().location).toMatch(/\/pt$/)
})

test('an unknown locale returns 404', async ({ page }) => {
  const response = await page.goto('/es')
  expect(response?.status()).toBe(404)
})
