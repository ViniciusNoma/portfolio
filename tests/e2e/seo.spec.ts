import { expect, test, type Page } from '@playwright/test'

const meta = (page: Page, attribute: 'name' | 'property', key: string) =>
  page.locator(`head meta[${attribute}="${key}"]`).getAttribute('content')

const pages = [
  {
    lang: 'pt',
    title: 'Portfólio de Vinicius Noma',
    description:
      'Full Stack Software Engineer, backend e pagamentos. Construí um checkout white label usado por cerca de 20 clientes e reduzi a emissão de certificados de mais de 20 s para 400 ms.',
    ogLocale: 'pt_BR',
  },
  {
    lang: 'en',
    title: "Vinicius Noma's portfolio",
    description:
      'Full Stack Software Engineer, backend and payments. Built a white-label checkout used by about 20 clients and cut certificate issuing from over 20 s to 400 ms.',
    ogLocale: 'en_US',
  },
] as const

for (const { lang, title, description, ogLocale } of pages) {
  test.describe(`/${lang}`, () => {
    test('has title, description and Open Graph in its language', async ({
      page,
      baseURL,
    }) => {
      await page.goto(`/${lang}`)
      await expect(page).toHaveTitle(title)
      expect(await meta(page, 'name', 'description')).toBe(description)
      expect(await meta(page, 'property', 'og:title')).toBe(title)
      expect(await meta(page, 'property', 'og:description')).toBe(description)
      expect(await meta(page, 'property', 'og:url')).toBe(`${baseURL}/${lang}`)
      expect(await meta(page, 'property', 'og:locale')).toBe(ogLocale)
      expect(await meta(page, 'name', 'twitter:card')).toBe(
        'summary_large_image',
      )
      expect(await meta(page, 'name', 'twitter:title')).toBe(title)
    })

    test('links its canonical URL and hreflang alternates', async ({
      page,
      baseURL,
    }) => {
      await page.goto(`/${lang}`)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${baseURL}/${lang}`,
      )
      const alternates = await page
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((links) =>
          links.map((link) => [
            link.getAttribute('hreflang'),
            link.getAttribute('href'),
          ]),
        )
      expect(alternates).toEqual([
        ['pt-BR', `${baseURL}/pt`],
        ['en', `${baseURL}/en`],
        ['x-default', `${baseURL}/en`],
      ])
    })

    test('serves its Open Graph image as a 1200×630 PNG', async ({
      page,
      request,
      baseURL,
    }) => {
      await page.goto(`/${lang}`)
      const image = await meta(page, 'property', 'og:image')
      expect(image).toMatch(
        new RegExp(`^${baseURL}/${lang}/opengraph-image(\\?|$)`),
      )
      expect(await meta(page, 'property', 'og:image:width')).toBe('1200')
      expect(await meta(page, 'property', 'og:image:height')).toBe('630')
      expect(await meta(page, 'name', 'twitter:image')).toBe(image)

      const response = await request.get(image!)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toBe('image/png')
      const png = await response.body()
      // PNG signature, then the IHDR chunk: width and height as 32-bit integers.
      expect(png.subarray(1, 4).toString()).toBe('PNG')
      expect(png.readUInt32BE(16)).toBe(1200)
      expect(png.readUInt32BE(20)).toBe(630)
    })
  })
}

test('robots.txt allows crawling and points to the sitemap', async ({
  request,
  baseURL,
}) => {
  const response = await request.get('/robots.txt')
  expect(response.status()).toBe(200)
  const body = await response.text()
  expect(body).toContain('Allow: /')
  expect(body).toContain(`Sitemap: ${baseURL}/sitemap.xml`)
})

test('the sitemap lists both locales', async ({ request, baseURL }) => {
  const response = await request.get('/sitemap.xml')
  expect(response.status()).toBe(200)
  const body = await response.text()
  expect(body).toContain(`<loc>${baseURL}/pt</loc>`)
  expect(body).toContain(`<loc>${baseURL}/en</loc>`)
  expect(body).toContain(`hreflang="x-default" href="${baseURL}/en"`)
})

test('the 404 page is not indexed and has no canonical URL', async ({
  page,
}) => {
  await page.goto('/en/anything')
  expect(await meta(page, 'name', 'robots')).toContain('noindex')
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
})

for (const path of ['/pt', '/en', '/en/anything']) {
  test(`${path} links the SVG favicon`, async ({ page, request }) => {
    await page.goto(path)
    const icon = page.locator('head link[rel="icon"]')
    await expect(icon).toHaveAttribute('type', 'image/svg+xml')
    const response = await request.get((await icon.getAttribute('href'))!)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('image/svg+xml')
  })
}
