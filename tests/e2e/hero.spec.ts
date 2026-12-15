import { expect, test } from '@playwright/test'

const copy = {
  pt: {
    tagline: 'Backend e pagamentos',
    intro:
      'Construo sistemas de pagamento para a América Latina. Na Z.ro, construí a base de um serviço de transferência bancária para países da região e o checkout white label usado por cerca de 20 clientes.',
    badge: 'Aberto a oportunidades',
    projects: 'Ver projetos',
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
    projects: 'See projects',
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

    await expect(
      hero.getByRole('link', { name: text.projects }),
    ).toHaveAttribute('href', '#projects')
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
}
