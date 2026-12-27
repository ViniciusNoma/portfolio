import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

// The e2e build renders tests/support/cases-fixture.tsx (E2E_CASES_FIXTURE).
const alpha = {
  slug: 'fixture-alpha',
  title: { pt: 'Caso de teste Alfa', en: 'Fixture case Alpha' },
}
const alphaStack = ['Tool A', 'Tool B', 'Tool B2', 'Tool B3', 'Tool B4']
const beta = {
  slug: 'fixture-beta',
  title: { pt: 'Caso de teste Beta', en: 'Fixture case Beta' },
}

const copy = {
  pt: {
    readCase: 'Ler o case',
    back: 'Voltar aos cases',
    next: 'Próximo case',
    sections: [
      'O desafio',
      'Minha contribuição',
      'A decisão',
      'O que mudou em produção',
    ],
  },
  en: {
    readCase: 'Read the case',
    back: 'Back to the cases',
    next: 'Next case',
    sections: [
      'The challenge',
      'My contribution',
      'The decision',
      'What changed in production',
    ],
  },
} as const

/** Presses Tab until `target` has focus; fails after `max` presses. */
async function tabTo(page: Page, target: Locator, max = 80) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab')
    if (await target.evaluate((element) => element === document.activeElement))
      return
  }
  throw new Error(`Tab never reached ${target}`)
}

test.describe('home page', () => {
  test('Cases comes right after the hero, with its header link first', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/en')
    const ids = await page
      .locator('main > section[id]')
      .evaluateAll((sections) => sections.map((section) => section.id))
    expect(ids[0]).toBe('cases')
    await expect(
      page
        .locator('[data-site-header]')
        .getByRole('navigation')
        .getByRole('link')
        .first(),
    ).toHaveText('Cases')
  })

  test('one card per case, in order, with title, company, summary, stack and result', async ({
    page,
  }) => {
    await page.goto('/pt')
    const cards = page.locator('#cases article')
    await expect(cards).toHaveCount(2)
    await expect(cards.getByRole('heading', { level: 3 })).toHaveText([
      alpha.title.pt,
      beta.title.pt,
    ])
    const first = cards.first()
    await expect(first).toContainText('Empresa Exemplo')
    await expect(first).toContainText(
      'Primeira frase do resumo de teste. Segunda frase do resumo de teste.',
    )
    await expect(first.locator('[data-case-result]')).toContainText(
      '42unidades de teste',
    )
    await expect(
      first.getByRole('list', { name: 'Stack' }).getByRole('listitem'),
    ).toHaveText(alphaStack)
    await expect(
      first.getByRole('link', {
        name: `${copy.pt.readCase}: ${alpha.title.pt}`,
      }),
    ).toHaveAttribute('href', `/pt/cases/${alpha.slug}`)
  })

  for (const [width, compact] of [
    [375, true],
    [767, true],
    [768, false],
  ] as const) {
    test(`the card is ${compact ? 'compact' : 'complete'} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/en')
      const card = page.locator('#cases article').first()
      const summary = card.getByText('First sentence of the fixture summary.')
      await expect(summary).toBeVisible({ visible: !compact })
      await expect(
        card.getByRole('list', { name: 'Stack' }).getByRole('listitem'),
      ).toHaveText(compact ? [...alphaStack.slice(0, 3), '+2'] : alphaStack)
      // Both keep the title, the company, the result and the link.
      await expect(card.getByText(alpha.title.en)).toBeVisible()
      await expect(card.getByText('Example Company')).toBeVisible()
      await expect(card.getByText('One-line fixture result.')).toBeVisible()
      await expect(card.getByText('42')).toBeVisible()
      await expect(card.getByRole('link')).toBeVisible()
    })
  }

  for (const [width, columns] of [
    [375, 1],
    [768, 2],
    [1280, 2],
  ] as const) {
    test(`${columns} column(s) of cards at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/en')
      const lefts = await page
        .locator('#cases article')
        .evaluateAll((cards) =>
          cards.map((card) => Math.round(card.getBoundingClientRect().left)),
        )
      expect(new Set(lefts).size).toBe(columns)
    })
  }
})

test.describe('keyboard only', () => {
  test.use({ reducedMotion: 'reduce' })

  test('home card → case page → back to #cases', async ({ page }) => {
    await page.goto('/pt')
    const read = page.getByRole('link', {
      name: `${copy.pt.readCase}: ${alpha.title.pt}`,
    })
    await tabTo(page, read)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`/pt/cases/${alpha.slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      alpha.title.pt,
    )

    await tabTo(page, page.getByRole('link', { name: copy.pt.back }))
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/pt#cases$/)
    await expect(page.locator('#cases')).toBeInViewport()
  })
})

test.describe('case page', () => {
  for (const lang of ['pt', 'en'] as const) {
    test(`${lang}: title, company, period, result, the four sections, stack and diagram`, async ({
      page,
    }) => {
      await page.goto(`/${lang}/cases/${alpha.slug}`)
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        lang === 'pt' ? 'pt-BR' : 'en',
      )
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        alpha.title[lang],
      )
      await expect(page.getByRole('main')).toContainText('2024 – 2025')
      const headings = page.getByRole('main').getByRole('heading', { level: 2 })
      for (const section of copy[lang].sections) {
        await expect(headings.filter({ hasText: section })).toHaveCount(1)
      }
      await expect(page.locator('[data-case-result]')).toContainText('42')
      await expect(page.locator('dl dt')).toHaveText(alphaStack)
      await expect(page.locator('figure figcaption')).toContainText(
        lang === 'pt' ? 'a entrada vai para a saída' : 'the input goes to',
      )
    })
  }

  test('the limits section shows only on a case that has one', async ({
    page,
  }) => {
    for (const [lang, heading, text] of [
      ['pt', 'Limites', 'Limite de teste do Beta.'],
      ['en', 'Limits', 'Fixture limit of Beta.'],
    ] as const) {
      await page.goto(`/${lang}/cases/${beta.slug}`)
      const limits = page.getByRole('region', { name: heading })
      await expect(limits).toContainText(text)
      await page.goto(`/${lang}/cases/${alpha.slug}`)
      await expect(page.getByRole('heading', { name: heading })).toHaveCount(0)
    }
  })

  test('the next case link goes round to the first case', async ({ page }) => {
    await page.goto(`/en/cases/${alpha.slug}`)
    await page
      .getByRole('link', { name: `${copy.en.next}: ${beta.title.en}` })
      .click()
    await expect(page).toHaveURL(`/en/cases/${beta.slug}`)
    await page
      .getByRole('link', { name: `${copy.en.next}: ${alpha.title.en}` })
      .click()
    await expect(page).toHaveURL(`/en/cases/${alpha.slug}`)
  })

  test('the header links point to the home page sections', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(`/pt/cases/${alpha.slug}`)
    const header = page.locator('[data-site-header]')
    await expect(header.getByRole('link', { name: 'Cases' })).toHaveAttribute(
      'href',
      '/pt#cases',
    )
    await expect(
      header.getByRole('link', { name: 'Vinicius Noma, página inicial' }),
    ).toHaveAttribute('href', '/pt')
  })

  test('on desktop the result and stack sit in a side column', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(`/en/cases/${alpha.slug}`)
    const text = await page
      .getByRole('heading', { name: copy.en.sections[0] })
      .boundingBox()
    const result = await page.locator('[data-case-result]').boundingBox()
    expect(result!.x).toBeGreaterThan(text!.x + text!.width)
    // About 70 characters per line: the text column stays within 70ch.
    const fits = await page
      .getByRole('heading', { name: copy.en.sections[0] })
      .evaluate((heading) => {
        const column = heading.closest('section')!.parentElement!
        const probe = document.createElement('span')
        probe.style.cssText = 'position:absolute;width:70ch'
        column.append(probe)
        const max = probe.getBoundingClientRect().width
        probe.remove()
        return column.getBoundingClientRect().width <= max + 1
      })
    expect(fits).toBe(true)
  })

  test('on mobile everything is one column, the result first', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(`/en/cases/${alpha.slug}`)
    const text = await page
      .getByRole('heading', { name: copy.en.sections[0] })
      .boundingBox()
    const result = await page.locator('[data-case-result]').boundingBox()
    expect(result!.y + result!.height).toBeLessThan(text!.y)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test.describe('language switcher', () => {
  test('keeps the case', async ({ page, context }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(`/pt/cases/${alpha.slug}`)
    const en = page.locator('[data-site-header]').getByRole('link', {
      name: /^EN/,
    })
    await expect(en).toHaveAttribute('href', `/en/cases/${alpha.slug}`)
    await en.click()
    await expect(page).toHaveURL(`/en/cases/${alpha.slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      alpha.title.en,
    )
    const cookie = (await context.cookies()).find(
      (c) => c.name === 'NEXT_LOCALE',
    )
    expect(cookie?.value).toBe('en')
  })
})

test.describe('unknown slug', () => {
  for (const [lang, title] of [
    ['pt', 'Página não encontrada'],
    ['en', 'Page not found'],
  ] as const) {
    test(`/${lang}/cases/unknown is the ${lang} 404`, async ({ page }) => {
      const response = await page.goto(`/${lang}/cases/unknown`)
      expect(response?.status()).toBe(404)
      await expect(page).toHaveURL(`/${lang}/cases/unknown`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    })
  }
})

test.describe('metadata', () => {
  const meta = (page: Page, attribute: 'name' | 'property', key: string) =>
    page.locator(`head meta[${attribute}="${key}"]`).getAttribute('content')

  test('title, description, canonical and hreflang of the case', async ({
    page,
    baseURL,
  }) => {
    await page.goto(`/pt/cases/${alpha.slug}`)
    await expect(page).toHaveTitle(`${alpha.title.pt} · Vinicius Noma`)
    expect(await meta(page, 'name', 'description')).toBe(
      'Primeira frase do resumo de teste. Segunda frase do resumo de teste.',
    )
    expect(await meta(page, 'property', 'og:type')).toBe('article')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${baseURL}/pt/cases/${alpha.slug}`,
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
      ['pt-BR', `${baseURL}/pt/cases/${alpha.slug}`],
      ['en', `${baseURL}/en/cases/${alpha.slug}`],
      ['x-default', `${baseURL}/en/cases/${alpha.slug}`],
    ])
  })

  for (const lang of ['pt', 'en'] as const) {
    test(`${lang}: the Open Graph image is a 1200×630 PNG with the case title as alt`, async ({
      page,
      request,
      baseURL,
    }) => {
      await page.goto(`/${lang}/cases/${alpha.slug}`)
      const image = await meta(page, 'property', 'og:image')
      expect(image).toMatch(
        new RegExp(
          `^${baseURL}/${lang}/cases/${alpha.slug}/opengraph-image/og(\\?|$)`,
        ),
      )
      expect(await meta(page, 'property', 'og:image:alt')).toBe(
        alpha.title[lang],
      )
      const response = await request.get(image!)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toBe('image/png')
      const png = await response.body()
      expect(png.readUInt32BE(16)).toBe(1200)
      expect(png.readUInt32BE(20)).toBe(630)
    })
  }

  test('the sitemap lists every case in both languages', async ({
    request,
    baseURL,
  }) => {
    const body = await (await request.get('/sitemap.xml')).text()
    for (const slug of [alpha.slug, beta.slug]) {
      for (const lang of ['pt', 'en']) {
        expect(body).toContain(`<loc>${baseURL}/${lang}/cases/${slug}</loc>`)
      }
      expect(body).toContain(
        `hreflang="x-default" href="${baseURL}/en/cases/${slug}"`,
      )
    }
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the case renders and its links work', async ({ page }) => {
    await page.goto('/en')
    await page
      .getByRole('link', { name: `${copy.en.readCase}: ${alpha.title.en}` })
      .click()
    await expect(page).toHaveURL(`/en/cases/${alpha.slug}`)
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(6)
    await page.getByRole('link', { name: copy.en.back }).click()
    await expect(page).toHaveURL(/\/en#cases$/)
  })
})

for (const colorScheme of ['light', 'dark'] as const) {
  for (const lang of ['pt', 'en'] as const) {
    test.describe(`axe, ${colorScheme} theme, ${lang} case page`, () => {
      test.use({ colorScheme })

      for (const width of [375, 768, 1280]) {
        test(`no violations at ${width}px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 800 })
          await page.goto(`/${lang}/cases/${alpha.slug}`)
          const results = await new AxeBuilder({ page })
            .withTags([
              'wcag2a',
              'wcag2aa',
              'wcag21a',
              'wcag21aa',
              'wcag22aa',
              'best-practice',
            ])
            .analyze()
          expect(results.violations).toEqual([])
        })
      }
    })
  }
}
