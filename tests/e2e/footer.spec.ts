import { expect, test, type Locator } from '@playwright/test'

const copy = {
  pt: {
    profiles: 'Perfis',
    github: 'GitHub de Vinicius Noma',
    linkedin: 'LinkedIn de Vinicius Noma',
    source: 'Código deste site',
  },
  en: {
    profiles: 'Profiles',
    github: 'Vinicius Noma on GitHub',
    linkedin: 'Vinicius Noma on LinkedIn',
    source: 'Source code',
  },
} as const

const repository = 'https://github.com/ViniciusNoma/portfolio'

for (const lang of ['pt', 'en'] as const) {
  test(`${lang}: copyright, profiles and the source code link`, async ({
    page,
  }) => {
    const text = copy[lang]
    await page.goto(`/${lang}`)
    const footer = page.getByRole('contentinfo')
    // The year is read at build time or at the last revalidation.
    await expect(
      footer.getByText(`© ${new Date().getFullYear()} Vinicius Noma`),
    ).toBeVisible()

    const profiles = footer.getByRole('list', { name: text.profiles })
    await expect(
      profiles.getByRole('link', { name: text.github }),
    ).toHaveAttribute('href', 'https://github.com/ViniciusNoma')
    await expect(
      profiles.getByRole('link', { name: text.linkedin }),
    ).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/vinicius-yukio-noma/',
    )

    const source = footer.getByRole('link', { name: text.source })
    await expect(source).toHaveAttribute('href', repository)
    await expect(source).toHaveAttribute('target', '_blank')
    await expect(source).toHaveAttribute('rel', /noopener/)
  })
}

async function boxes(footer: Locator) {
  const items = [
    footer.getByText(/^© \d{4} Vinicius Noma$/),
    footer.getByRole('list'),
    footer.getByRole('link', { name: 'Source code' }),
  ]
  return Promise.all(items.map(async (item) => (await item.boundingBox())!))
}

test('mobile (375 px): items are stacked and centered', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/en')
  const items = await boxes(page.getByRole('contentinfo'))
  for (let index = 1; index < items.length; index++) {
    expect(items[index]!.y).toBeGreaterThanOrEqual(
      items[index - 1]!.y + items[index - 1]!.height,
    )
  }
  for (const box of items) {
    expect(Math.abs(box.x + box.width / 2 - 375 / 2)).toBeLessThanOrEqual(1)
  }
})

for (const width of [768, 1280]) {
  test(`at ${width}px the items share one line`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/en')
    const items = await boxes(page.getByRole('contentinfo'))
    const centers = items.map((box) => box.y + box.height / 2)
    for (const center of centers) {
      expect(Math.abs(center - centers[0]!)).toBeLessThanOrEqual(1)
    }
    for (let index = 1; index < items.length; index++) {
      expect(items[index]!.x).toBeGreaterThan(
        items[index - 1]!.x + items[index - 1]!.width,
      )
    }
  })
}
