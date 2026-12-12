import { expect, test, type Page } from '@playwright/test'

const copy = {
  pt: {
    htmlLang: 'pt-BR',
    title: 'Página não encontrada',
    backHome: 'Voltar para o início',
    about: 'Sobre',
    source: 'Código deste site',
  },
  en: {
    htmlLang: 'en',
    title: 'Page not found',
    backHome: 'Back to the home page',
    about: 'About',
    source: 'Source code',
  },
} as const

async function expectNotFound(page: Page, path: string, lang: 'pt' | 'en') {
  const text = copy[lang]
  const response = await page.goto(path)
  expect(response?.status()).toBe(404)
  // The URL stays as typed: the proxy rewrites, it does not redirect.
  await expect(page).toHaveURL(path)
  await expect(page.locator('html')).toHaveAttribute('lang', text.htmlLang)
  await expect(page).toHaveTitle(`${text.title} · Vinicius Noma`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(text.title)
  await expect(
    page.getByRole('main').getByRole('link', { name: text.backHome }),
  ).toHaveAttribute('href', `/${lang}`)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex/,
  )
}

test.describe('browser in English', () => {
  test.use({ locale: 'en-US' })

  test('/pt/anything shows the 404 in Portuguese', async ({ page }) => {
    await expectNotFound(page, '/pt/anything', 'pt')
  })

  test('/en/anything shows the 404 in English', async ({ page }) => {
    await expectNotFound(page, '/en/anything', 'en')
  })

  test('a deeper path keeps its language', async ({ page }) => {
    await expectNotFound(page, '/pt/a/b', 'pt')
  })

  test('/pt/page-not-found is a 404 too', async ({ page }) => {
    await expectNotFound(page, '/pt/page-not-found', 'pt')
  })
})

test.describe('browser in Spanish', () => {
  test.use({ locale: 'es-ES' })

  test('/es shows the 404 in English, the default', async ({ page }) => {
    await expectNotFound(page, '/es', 'en')
  })

  test('/es/anything shows the 404 in English', async ({ page }) => {
    await expectNotFound(page, '/es/anything', 'en')
  })
})

test.describe('browser in Portuguese', () => {
  test.use({ locale: 'pt-BR' })

  test('/es follows the browser language, like `/`', async ({ page }) => {
    await expectNotFound(page, '/es', 'pt')
  })

  test('cookie NEXT_LOCALE=en wins over the browser language', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      { name: 'NEXT_LOCALE', value: 'en', url: baseURL },
    ])
    await expectNotFound(page, '/es', 'en')
  })
})

test('the 404 has the site header and footer, linked to the home page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/pt/anything')
  const header = page.locator('[data-site-header]')
  await expect(
    header.getByRole('link', { name: 'Vinicius Noma, página inicial' }),
  ).toHaveAttribute('href', '/pt')
  await expect(header.getByRole('link', { name: 'Sobre' })).toHaveAttribute(
    'href',
    '/pt#about',
  )
  await header.getByRole('link', { name: 'Sobre' }).click()
  await expect(page).toHaveURL(/\/pt#about$/)
  await expect(page.locator('#about')).toBeInViewport()

  await page.goBack()
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: copy.pt.source }),
  ).toHaveAttribute('href', 'https://github.com/ViniciusNoma/portfolio')
})

test('the back link opens the home page of that language', async ({ page }) => {
  await page.goto('/en/anything')
  await page.getByRole('link', { name: copy.en.backHome }).click()
  await expect(page).toHaveURL('/en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Vinicius Noma',
  )
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`follows the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/en/anything')
    const html = page.locator('html')
    if (colorScheme === 'dark') await expect(html).toHaveClass(/\bdark\b/)
    else await expect(html).not.toHaveClass(/\bdark\b/)
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the 404 text, header and footer are in the HTML', async ({ page }) => {
    await page.goto('/pt/anything')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      copy.pt.title,
    )
    await expect(page.locator('[data-site-header]')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
  })
})
