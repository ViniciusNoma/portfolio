import { expect, test, type Locator, type Page } from '@playwright/test'

const copy = {
  pt: {
    tagline: 'Backend e pagamentos',
    intro:
      'Tenho mais de 6 anos de experiência e trabalho com Node.js, NestJS e TypeScript em sistemas de pagamento para a América Latina. Na Z.ro, construí a base de um serviço de transferência bancária para países da região e o checkout white label usado por cerca de 20 clientes.',
    badge: 'Aberto a oportunidades',
    cases: 'Ver cases técnicos',
    contact: 'Fale comigo',
    github: 'GitHub de Vinicius Noma',
    linkedin: 'LinkedIn de Vinicius Noma',
    email: 'Enviar e-mail para Vinicius Noma',
    photo: 'Foto de Vinicius Noma',
  },
  en: {
    tagline: 'Backend and payments',
    intro:
      'I have 6+ years of experience and work with Node.js, NestJS, and TypeScript on payment systems for Latin America. At Z.ro, I built the foundation of a bank transfer service for countries in the region and the white-label checkout used by about 20 clients.',
    badge: 'Open to opportunities',
    cases: 'See case studies',
    contact: 'Get in touch',
    github: 'Vinicius Noma on GitHub',
    linkedin: 'Vinicius Noma on LinkedIn',
    email: 'Send an e-mail to Vinicius Noma',
    photo: 'Photo of Vinicius Noma',
  },
} as const

const heroOf = (page: Page) =>
  page.locator('section', { has: page.getByRole('heading', { level: 1 }) })

async function box(locator: Locator) {
  const rect = await locator.boundingBox()
  expect(rect).not.toBeNull()
  return rect!
}

const naturalWidth = (photo: Locator) =>
  photo.evaluate((img: HTMLImageElement) => img.naturalWidth)

/** Waits until the photo has loaded, then returns the page's cumulative layout shift. */
async function photoLoadedCls(page: Page, photo: Locator) {
  await expect.poll(() => naturalWidth(photo)).toBeGreaterThan(0)
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let cls = 0
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & {
            value: number
            hadRecentInput: boolean
          })[]) {
            if (!entry.hadRecentInput) cls += entry.value
          }
        }).observe({ type: 'layout-shift', buffered: true })
        // Buffered entries are delivered on the next task.
        setTimeout(() => resolve(cls), 100)
      }),
  )
}

for (const lang of ['pt', 'en'] as const) {
  test(`${lang}: hero copy, CTAs and profile links`, async ({ page }) => {
    const text = copy[lang]
    await page.goto(`/${lang}`)
    const hero = heroOf(page)
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(
      'Vinicius Noma',
    )
    // The role is in English in both languages.
    const role = hero.getByText('Full Stack Software Engineer', { exact: true })
    await expect(role).toBeVisible()
    await expect(role).toHaveAttribute('lang', 'en')
    await expect(hero.getByText(text.tagline, { exact: true })).toBeVisible()
    await expect(hero.getByText(text.intro)).toBeVisible()
    await expect(hero.getByText(text.badge)).toBeVisible()

    await expect(hero.getByRole('link', { name: text.cases })).toHaveAttribute(
      'href',
      '#cases',
    )
    await expect(hero.locator('a[href="#projects"]')).toHaveCount(0)
    await expect(
      hero.getByRole('link', { name: text.contact }),
    ).toHaveAttribute('href', '#contact')

    await expect(hero.getByRole('link', { name: text.github })).toHaveAttribute(
      'href',
      'https://github.com/ViniciusNoma',
    )
    await expect(
      hero.getByRole('link', { name: text.linkedin }),
    ).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/vinicius-yukio-noma/',
    )
    await expect(hero.getByRole('link', { name: text.email })).toHaveAttribute(
      'href',
      /^mailto:/,
    )
  })

  for (const width of [375, 1280]) {
    test(`${lang}: the main button scrolls to the Cases section at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(`/${lang}`)
      await page.getByRole('link', { name: copy[lang].cases }).click()
      await expect(page).toHaveURL(`/${lang}#cases`)
      // At the top of the window, with its title clear of the fixed header.
      await expect
        .poll(() =>
          page.evaluate(() => {
            const rect = (selector: string) =>
              document.querySelector(selector)!.getBoundingClientRect()
            const header = rect('[data-site-header]').bottom
            const title = rect('#cases-title').top
            return title >= header && title < header + 200
          }),
        )
        .toBe(true)
    })
  }

  test(`${lang}: at 375px the hero does not repeat the cases and nothing overflows`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(`/${lang}`)
    const hero = heroOf(page)
    // The Cases section right below lists them.
    await expect(hero.locator('a[href*="/cases/"]')).toHaveCount(0)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test(`${lang}: the photo has a translated alt, shows once and causes no layout shift`, async ({
    page,
  }) => {
    await page.goto(`/${lang}`)
    const photo = page.getByRole('img', { name: copy[lang].photo })
    await expect(photo).toHaveCount(1)
    await expect(
      heroOf(page).getByRole('img', { name: copy[lang].photo }),
    ).toBeVisible()
    expect(await photoLoadedCls(page, photo)).toBe(0)
  })
}

test.describe('Hero layout', () => {
  test('375px: small photo above the name', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto('/en')
    const hero = heroOf(page)
    const photo = await box(hero.getByRole('img', { name: copy.en.photo }))
    const name = await box(hero.getByRole('heading', { level: 1 }))
    expect(photo.width).toBeLessThanOrEqual(80)
    expect(photo.y + photo.height).toBeLessThanOrEqual(name.y)
  })

  test('1280px: badge on top, photo beside the name, buttons and links visible without scrolling', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto('/en')
    const hero = heroOf(page)
    const photo = await box(hero.getByRole('img', { name: copy.en.photo }))
    const badge = await box(hero.getByText(copy.en.badge))
    const name = await box(hero.getByRole('heading', { level: 1 }))
    const tagline = await box(hero.getByText(copy.en.tagline, { exact: true }))
    expect(photo.width).toBeLessThanOrEqual(96)
    // Badge above, left-aligned with the photo.
    expect(badge.y + badge.height).toBeLessThanOrEqual(photo.y)
    expect(Math.abs(badge.x - photo.x)).toBeLessThanOrEqual(1)
    // Photo on the left of the name block and centered on it.
    expect(photo.x + photo.width).toBeLessThan(name.x)
    const blockCenter = (name.y + tagline.y + tagline.height) / 2
    expect(
      Math.abs(photo.y + photo.height / 2 - blockCenter),
    ).toBeLessThanOrEqual(4)
    for (const link of [
      hero.getByRole('link', { name: copy.en.cases }),
      hero.getByRole('link', { name: copy.en.contact }),
      hero.getByRole('link', { name: copy.en.email }),
    ]) {
      await expect(link).toBeInViewport({ ratio: 1 })
    }
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the photo still shows', async ({ page }) => {
    await page.goto('/pt')
    const photo = heroOf(page).getByRole('img', { name: copy.pt.photo })
    await expect.poll(() => naturalWidth(photo)).toBeGreaterThan(0)
  })
})
