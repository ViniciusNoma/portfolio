import { expect, test, type Locator, type Page } from '@playwright/test'

const widths = [375, 768, 1280] as const

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const header = document.querySelector<HTMLElement>('[data-site-header]')!
    return {
      page: document.documentElement.scrollWidth - window.innerWidth,
      bar: header.firstElementChild!.scrollWidth - header.clientWidth,
      height: header.getBoundingClientRect().height,
    }
  })
  expect(overflow.page).toBeLessThanOrEqual(0)
  expect(overflow.bar).toBeLessThanOrEqual(0)
  // 64 px bar + 1 px border: anything taller means something wrapped.
  expect(overflow.height).toBeLessThanOrEqual(65)
}

for (const width of widths) {
  for (const lang of ['pt', 'en'] as const) {
    test(`${lang} at ${width}px: the bar fits on one line`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(`/${lang}`)
      await expectNoHorizontalOverflow(page)
      const name = page.getByRole('link', { name: /^Vinicius Noma,/ })
      expect((await name.boundingBox())!.height).toBeLessThan(30)
    })
  }
}

test('the skip link is the first focusable element and jumps to the content', async ({
  page,
}) => {
  await page.goto('/en')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#content$/)
})

test.describe('mobile (375 px)', () => {
  test.use({ viewport: { width: 375, height: 740 } })

  test('shows only the name and the menu button', async ({ page }) => {
    await page.goto('/en')
    const header = page.locator('[data-site-header]')
    await expect(
      header.getByRole('button', { name: 'Open menu' }),
    ).toBeVisible()
    await expect(header.getByRole('navigation')).toBeHidden()
    await expect(header.getByRole('button', { name: 'Résumé' })).toBeHidden()
  })

  test('the menu opens and closes with the keyboard only', async ({ page }) => {
    await page.goto('/en')
    const trigger = page.getByRole('button', { name: 'Open menu' })
    await page.keyboard.press('Tab') // skip link
    await page.keyboard.press('Tab') // name
    await page.keyboard.press('Tab')
    await expect(trigger).toBeFocused()

    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Menu' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('link', { name: 'Projects' })).toBeVisible()
    await expect(
      dialog.getByRole('link', { name: 'Português (PDF)' }),
    ).toHaveAttribute('href', '/cv/vinicius-noma-fullstack-pt.pdf')
    await expect(
      dialog.getByRole('button', { name: 'Dark theme' }),
    ).toBeVisible()

    // Focus stays inside the dialog.
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab')
      expect(
        await dialog.evaluate((element) =>
          element.contains(document.activeElement),
        ),
      ).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()

    // The ✕ button closes it too.
    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Close menu' }).focus()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('the menu locks the page scroll', async ({ page }) => {
    await page.goto('/en')
    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.mouse.move(100, 400)
    await page.mouse.wheel(0, 800)
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('following a link closes the menu and shows the section', async ({
    page,
  }) => {
    await page.goto('/en')
    await page.getByRole('button', { name: 'Open menu' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('link', { name: 'Projects' }).focus()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(/#projects$/)
    await expect(page.locator('#projects')).toBeInViewport()
  })
})

test.describe('tablet and desktop', () => {
  for (const width of [768, 1280]) {
    test(`at ${width}px everything is in the bar, with no menu button`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/en')
      const header = page.locator('[data-site-header]')
      for (const name of ['About', 'Stacks', 'Projects', 'Contact']) {
        await expect(header.getByRole('link', { name })).toBeVisible()
      }
      await expect(header.getByRole('link', { name: /^PT/ })).toBeVisible()
      await expect(
        header.getByRole('button', { name: 'Dark theme' }),
      ).toBeVisible()
      await expect(header.getByRole('button', { name: 'Résumé' })).toBeVisible()
      await expect(
        header.getByRole('button', { name: 'Open menu' }),
      ).toBeHidden()
    })
  }
})

test.describe('language switcher', () => {
  test.use({ locale: 'en-US' })

  test('the current language is marked and is not a link', async ({ page }) => {
    await page.goto('/pt')
    const switcher = page
      .locator('[data-site-header]')
      .getByRole('list', { name: 'Idioma' })
    await expect(switcher.locator('[aria-current="true"]')).toHaveText(/^PT/)
    await expect(switcher.getByRole('link')).toHaveCount(1)
    await expect(switcher.getByRole('link')).toHaveText(/^EN/)
  })

  test('keeps the section and makes `/` open the chosen language', async ({
    page,
    context,
  }) => {
    // The browser asks for English, so only the cookie can bring `/` to Portuguese.
    await page.goto('/en#projects')
    await expect(
      page.getByRole('link', { name: 'Projects', exact: true }).first(),
    ).toHaveAttribute('aria-current', 'true')

    await page
      .locator('[data-site-header]')
      .getByRole('link', { name: /^PT/ })
      .click()
    await expect(page).toHaveURL(/\/pt#projects$/)
    await expect(page.locator('#projects')).toBeInViewport()

    const cookie = (await context.cookies()).find(
      (c) => c.name === 'NEXT_LOCALE',
    )
    expect(cookie?.value).toBe('pt')
    const oneYear = 365 * 24 * 60 * 60
    expect(cookie!.expires - Date.now() / 1000).toBeGreaterThan(oneYear - 60)

    await page.goto('/')
    await expect(page).toHaveURL(/\/pt$/)
  })

  test('from the top of the page it goes to the top', async ({ page }) => {
    await page.goto('/en')
    await page
      .locator('[data-site-header]')
      .getByRole('link', { name: /^PT/ })
      .click()
    await expect(page).toHaveURL(/\/pt$/)
  })
})

const resumeButton = '[data-site-header] button[aria-haspopup="menu"]'

test.describe('résumé menu', () => {
  for (const [lang, first, second] of [
    ['pt', 'Português (PDF)', 'English (PDF)'],
    ['en', 'English (PDF)', 'Português (PDF)'],
  ] as const) {
    test(`${lang}: opens with the page's language first`, async ({ page }) => {
      await page.goto(`/${lang}`)
      await expect(
        page.getByRole('button', {
          name: lang === 'pt' ? 'Currículo' : 'Résumé',
        }),
      ).toHaveAttribute('aria-expanded', 'false')
      // While the menu is open, Radix hides the rest of the page from the accessibility tree.
      const button = page.locator(resumeButton)
      await button.focus()
      await page.keyboard.press('Enter')
      await expect(button).toHaveAttribute('aria-expanded', 'true')
      const items = page.getByRole('menuitem')
      await expect(items).toHaveText([first, second])
    })
  }

  test('arrow keys move, Esc closes it and focus returns', async ({ page }) => {
    await page.goto('/en')
    const button = page.locator(resumeButton)
    const menu = page.getByRole('menu')
    await button.focus()
    await page.keyboard.press('ArrowDown')
    await expect(menu).toBeVisible()
    const items = page.getByRole('menuitem')
    await expect(items.nth(0)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(items.nth(1)).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(items.nth(0)).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(button).toBeFocused()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  test('a click outside closes it and focus returns', async ({ page }) => {
    await page.goto('/en')
    const button = page.locator(resumeButton)
    const menu = page.getByRole('menu')
    await button.click()
    await expect(menu).toBeVisible()
    // Radix starts listening for outside clicks one task after the menu opens.
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)))
    await page.mouse.click(20, 500)
    await expect(menu).toBeHidden()
    await expect(button).toBeFocused()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  for (const [name, file] of [
    ['Português (PDF)', 'vinicius-noma-fullstack-pt.pdf'],
    ['English (PDF)', 'vinicius-noma-fullstack-en.pdf'],
  ] as const) {
    test(`${name} downloads ${file}`, async ({ page }) => {
      await page.goto('/en')
      await page.getByRole('button', { name: 'Résumé' }).click()
      const item = page.getByRole('menuitem', { name })
      await expect(item).toHaveAttribute('href', `/cv/${file}`)
      await expect(item).toHaveAttribute('download', '')
      const download = page.waitForEvent('download')
      await item.click()
      expect((await download).suggestedFilename()).toBe(file)
    })
  }
})

test.describe('active section', () => {
  test('the anchor of the visible section is highlighted while scrolling', async ({
    page,
  }) => {
    await page.goto('/en')
    const nav = page
      .locator('[data-site-header]')
      .getByRole('navigation', { name: 'Main navigation' })
    const current = nav.locator('[aria-current="true"]')
    await expect(current).toHaveCount(0)

    for (const [id, label] of [
      ['cases', 'Cases'],
      ['projects', 'Projects'],
      ['about', 'About'],
      ['stacks', 'Stacks'],
    ] as const) {
      await page.evaluate((sectionId) => {
        const top =
          document.getElementById(sectionId)!.getBoundingClientRect().top +
          window.scrollY
        window.scrollTo({ top: top - 64 + 40, behavior: 'instant' })
      }, id)
      await expect(current).toHaveText(label)
    }

    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
    )
    await expect(current).toHaveText('Contact')

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await expect(current).toHaveCount(0)
  })

  // The end of a smooth scroll moves the page by a few pixels only: the highlight must
  // follow it at any window height.
  for (const height of [700, 900, 1080, 1300]) {
    test(`clicking an anchor highlights it after the smooth scroll, ${height}px tall`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.setViewportSize({ width: 1280, height })
      const nav = page.locator('[data-site-header]').getByRole('navigation')
      for (const label of ['Cases', 'Projects', 'About', 'Contact']) {
        await page.goto('/en')
        const link = nav.getByRole('link', { name: label })
        await link.click()
        await expect(link).toHaveAttribute('aria-current', 'true')
      }
    })
  }

  test('the sections, the nav and the mobile menu share one order', async ({
    page,
  }) => {
    const order = ['cases', 'projects', 'about', 'stacks', 'contact']
    const anchors = order.map((id) => `#${id}`)
    const hrefs = (links: Locator) =>
      links.evaluateAll((all) => all.map((link) => link.getAttribute('href')))

    await page.goto('/en')
    const sections = await page
      .locator('main > section[id]')
      .evaluateAll((all) => all.map((section) => section.id))
    expect(sections).toEqual(order)
    const header = page.locator('[data-site-header]')
    expect(
      await hrefs(header.getByRole('navigation').getByRole('link')),
    ).toEqual(anchors)

    await page.setViewportSize({ width: 375, height: 740 })
    await page.getByRole('button', { name: 'Open menu' }).click()
    const menu = page.getByRole('dialog').getByRole('navigation')
    await expect(menu).toBeVisible()
    expect(await hrefs(menu.getByRole('link'))).toEqual(anchors)
  })

  test('sections are not hidden behind the bar', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/en')
    await page.getByRole('link', { name: 'Stacks', exact: true }).click()
    const top = await page
      .locator('#stacks')
      .evaluate((element) => element.getBoundingClientRect().top)
    expect(Math.round(top)).toBe(64)
  })

  test('smooth scrolling only without reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/en')
    const behavior = () =>
      page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      )
    expect(await behavior()).toBe('smooth')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(await behavior()).toBe('auto')
  })
})
