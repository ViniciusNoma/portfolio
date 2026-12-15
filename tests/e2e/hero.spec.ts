import { expect, test } from '@playwright/test'

// The e2e build renders these cases (E2E_CASES_FIXTURE); site-cases.spec.ts checks the
// real one on a deployed site.
import { cases } from '../support/cases-fixture'

const firstCase = cases[0]!

const copy = {
  pt: {
    tagline: 'Backend e pagamentos',
    intro:
      'Construo sistemas de pagamento para a América Latina. Na Z.ro, construí a base de um serviço de transferência bancária para países da região e o checkout white label usado por cerca de 20 clientes.',
    badge: 'Aberto a oportunidades',
    cases: 'Ver cases técnicos',
    casesLabel: 'Cases técnicos',
    contact: 'Fale comigo',
    github: 'GitHub de Vinicius Noma',
    linkedin: 'LinkedIn de Vinicius Noma',
    email: 'Enviar e-mail para Vinicius Noma',
  },
  en: {
    tagline: 'Backend and payments',
    intro:
      'I build payment systems for Latin America. At Z.ro, I built the foundation of a bank transfer service for Latin American countries and the white-label checkout used by about 20 clients.',
    badge: 'Open to opportunities',
    cases: 'See case studies',
    casesLabel: 'Case studies',
    contact: 'Get in touch',
    github: 'Vinicius Noma on GitHub',
    linkedin: 'Vinicius Noma on LinkedIn',
    email: 'Send an e-mail to Vinicius Noma',
  },
} as const

for (const lang of ['pt', 'en'] as const) {
  test(`${lang}: hero copy, CTAs and profile links`, async ({ page }) => {
    const text = copy[lang]
    await page.goto(`/${lang}`)
    const hero = page.locator('section', {
      has: page.getByRole('heading', { level: 1 }),
    })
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
      `/${lang}/cases/${firstCase.slug}`,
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

  test(`${lang}: the main button opens the first case in one click`, async ({
    page,
  }) => {
    await page.goto(`/${lang}`)
    await page.getByRole('link', { name: copy[lang].cases }).click()
    await expect(page).toHaveURL(`/${lang}/cases/${firstCase.slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      firstCase.title[lang],
    )
  })

  test(`${lang}: on desktop every case is listed beside the text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(`/${lang}`)
    const list = page.getByRole('list', { name: copy[lang].casesLabel })
    const links = list.getByRole('link')
    await expect(links).toHaveCount(cases.length)
    for (const [index, study] of cases.entries()) {
      await expect(links.nth(index)).toHaveAccessibleName(
        `${study.title[lang]} ${study.result.text[lang]}`,
      )
      await expect(links.nth(index)).toHaveAttribute(
        'href',
        `/${lang}/cases/${study.slug}`,
      )
    }
    const title = await page.getByRole('heading', { level: 1 }).boundingBox()
    const box = await list.boundingBox()
    expect(box!.x).toBeGreaterThanOrEqual(title!.x + title!.width)
  })

  test(`${lang}: at 375px one case shows and nothing overflows`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(`/${lang}`)
    const links = page
      .getByRole('list', { name: copy[lang].casesLabel })
      .getByRole('link')
    await expect(links).toHaveCount(1)
    await expect(links).toContainText(firstCase.title[lang])
    await expect(links).toContainText(firstCase.result.text[lang])
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
}
