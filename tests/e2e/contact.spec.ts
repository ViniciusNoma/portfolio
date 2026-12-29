import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

import {
  contactMock,
  e2eContactSecrets,
  e2eContactTo,
  e2eTurnstileSiteKey,
  ipKey,
  resendFailureName,
} from '../support/contact-mock'
import {
  dictionaries,
  emailsWith,
  fillForm,
  form,
  openContact,
  ownerEmail,
  section,
  submit,
  withEmail,
} from '../support/contact-page'

const langs = ['pt', 'en'] as const
const turnstileLanguage = { pt: 'pt-br', en: 'en' }

async function box(locator: Locator) {
  const rect = await locator.boundingBox()
  expect(rect).not.toBeNull()
  return rect!
}

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .include('section#contact')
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
}

for (const lang of langs) {
  const dict = dictionaries[lang]
  const texts = dict.contact.form

  test.describe(`${lang}: Contact links`, () => {
    test('shows the e-mail, profiles and both résumés', async ({ page }) => {
      await openContact(page, lang)
      const links = section(page).locator('[data-contact-links]')
      await expect(
        section(page).getByRole('heading', {
          level: 2,
          name: dict.nav.contact,
        }),
      ).toBeVisible()
      await expect(
        links.getByRole('link', { name: ownerEmail }),
      ).toHaveAttribute('href', `mailto:${ownerEmail}`)
      const linkedin = links.getByRole('link', { name: dict.contact.linkedin })
      await expect(linkedin).toHaveAttribute(
        'href',
        'https://www.linkedin.com/in/vinicius-yukio-noma/',
      )
      await expect(linkedin).toHaveAttribute('target', '_blank')
      await expect(
        links.getByRole('link', { name: dict.contact.github }),
      ).toHaveAttribute('href', 'https://github.com/ViniciusNoma')
      // Direct links, the page's language first.
      const cv = links.getByRole('list', { name: dict.cv.button })
      const other = lang === 'pt' ? 'en' : 'pt'
      await expect(cv.getByRole('link')).toHaveText([
        dict.cv[lang],
        dict.cv[other],
      ])
      await expect(cv.getByRole('link').first()).toHaveAttribute(
        'href',
        `/cv/vinicius-noma-fullstack-${lang}.pdf`,
      )
      await expect(cv.getByRole('link').first()).toHaveAttribute('download', '')
    })

    test('copies the e-mail and says "Copied" for 2 s', async ({
      page,
      context,
    }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await openContact(page, lang)
      // Located by place: its name changes to "Copied".
      const button = section(page).locator('[data-contact-links] button')
      await expect(button).toHaveAccessibleName(dict.contact.copyEmail)
      // With JavaScript, only the button: the mailto: fallback stays hidden.
      await expect(
        section(page).getByRole('link', { name: dict.contact.copyEmail }),
      ).toBeHidden()
      await button.click()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        ownerEmail,
      )
      await expect(button).toHaveText(dict.contact.copied)
      await expect(section(page).getByRole('status')).toHaveText(
        dict.contact.copied,
      )
      await page.waitForTimeout(1500)
      await expect(button).toHaveText(dict.contact.copied)
      await expect(button).toHaveText(dict.contact.copyEmail, { timeout: 1500 })
      await expect(section(page).getByRole('status')).toHaveText('')
    })
  })

  test.describe(`${lang}: Contact form`, () => {
    test('starts empty with "Send" enabled', async ({ page }) => {
      await openContact(page, lang)
      for (const name of ['name', 'email', 'message'] as const) {
        const field = form(page).getByLabel(texts[name])
        await expect(field).toHaveValue('')
        await expect(field).toHaveAttribute(
          'placeholder',
          texts.placeholders[name],
        )
      }
      await expect(
        form(page).getByRole('button', { name: texts.submit }),
      ).toBeEnabled()
      await expect(form(page)).toHaveAccessibleName(texts.label)
    })

    test('validation errors: under each field, announced, focus on the first', async ({
      page,
    }) => {
      await openContact(page, lang)
      await submit(page, lang)
      for (const name of ['name', 'email', 'message'] as const) {
        const field = form(page).getByLabel(texts[name])
        await expect(field).toHaveAttribute('aria-invalid', 'true')
        await expect(field).toHaveAccessibleDescription(texts.errors[name])
      }
      await expect(form(page).getByLabel(texts.name)).toBeFocused()
    })

    test('validates a field on blur and clears the error once valid', async ({
      page,
    }) => {
      await openContact(page, lang)
      const email = form(page).getByLabel(texts.email)
      await email.fill('ada@')
      await email.blur()
      await expect(email).toHaveAttribute('aria-invalid', 'true')
      await expect(form(page).getByText(texts.errors.email)).toBeVisible()
      await email.fill('ada@example.com')
      await expect(email).not.toHaveAttribute('aria-invalid')
      await expect(form(page).getByText(texts.errors.email)).toHaveCount(0)
    })

    test('the widget gets the page language, theme and site key', async ({
      page,
    }) => {
      await openContact(page, lang)
      const widget = form(page).locator('[data-turnstile]')
      // Nothing loads before the visitor uses the form.
      await expect(widget).toBeEmpty()
      await form(page).getByLabel(texts.name).focus()
      await expect(widget).toHaveAttribute(
        'data-language',
        turnstileLanguage[lang],
      )
      await expect(widget).toHaveAttribute('data-theme', 'light')
      await expect(widget).toHaveAttribute('data-sitekey', e2eTurnstileSiteKey)
      await page.evaluate(() => document.documentElement.classList.add('dark'))
      await expect(widget).toHaveAttribute('data-theme', 'dark')
    })

    test('sends: "Sending…", then success with the visitor as reply-to', async ({
      page,
    }) => {
      await openContact(page, lang)
      const values = await fillForm(page, lang)
      // Hold the Server Action a moment to see the pending state.
      await page.route(`**/${lang}`, async (route) => {
        if (route.request().method() === 'POST') {
          await new Promise((resolve) => setTimeout(resolve, 600))
        }
        await route.continue()
      })
      await submit(page, lang)
      const sending = form(page).getByRole('button', { name: texts.sending })
      await expect(sending).toBeDisabled()
      await expect(form(page).getByLabel(texts.message)).toHaveValue(
        values.message,
      )

      const success = section(page).locator('[data-contact-success]')
      await expect(success.getByRole('status')).toHaveText(texts.success)
      await expect(success).toBeFocused()
      await expect(form(page)).toHaveCount(0)

      const [email] = await emailsWith(values.message)
      expect(email).toMatchObject({
        to: e2eContactTo,
        reply_to: values.email,
        subject: `[Site] ${values.name}`,
        from: 'onboarding@resend.dev',
      })

      // "Send another message" brings back an empty form.
      await success.getByRole('button', { name: texts.sendAnother }).click()
      const name = form(page).getByLabel(texts.name)
      await expect(name).toHaveValue('')
      await expect(name).toBeFocused()
    })

    test('with the honeypot filled: "success", and no e-mail', async ({
      page,
    }) => {
      await openContact(page, lang)
      const values = await fillForm(page, lang)
      await form(page)
        .locator('input[name="website"]')
        .evaluate((input: HTMLInputElement) => {
          input.value = 'https://spam.example'
        })
      await submit(page, lang)
      await expect(
        section(page).locator('[data-contact-success]').getByRole('status'),
      ).toHaveText(texts.success)
      expect(await emailsWith(values.message)).toEqual([])
    })

    test('Turnstile failed: resets the widget and keeps the text', async ({
      page,
    }) => {
      await openContact(page, lang, { failTurnstile: true })
      const values = await fillForm(page, lang)
      await submit(page, lang)
      await expect(form(page).getByRole('alert')).toHaveText(
        texts.errors.verifyFailed,
      )
      await expect(form(page).locator('[data-turnstile]')).toHaveAttribute(
        'data-resets',
        '1',
      )
      await expect(form(page).getByLabel(texts.message)).toHaveValue(
        values.message,
      )
      expect(await emailsWith(values.message)).toEqual([])
    })

    test('send error: keeps the text and links the e-mail', async ({
      page,
    }) => {
      await openContact(page, lang)
      const values = await fillForm(page, lang, { name: resendFailureName })
      await submit(page, lang)
      const alert = form(page).getByRole('alert')
      await expect(alert).toHaveText(withEmail(texts.errors.sendFailed))
      await expect(
        alert.getByRole('link', { name: ownerEmail }),
      ).toHaveAttribute('href', `mailto:${ownerEmail}`)
      await expect(form(page).getByLabel(texts.name)).toHaveValue(values.name)
      await expect(form(page).getByLabel(texts.message)).toHaveValue(
        values.message,
      )
    })

    test('send error: tells the owner, without visitor data', async ({
      page,
    }) => {
      const reports = async () =>
        (await (await fetch(`${contactMock}/__reports`)).json()) as string[]
      const before = (await reports()).length
      await openContact(page, lang)
      const values = await fillForm(page, lang, { name: resendFailureName })
      await submit(page, lang)
      await expect(form(page).getByRole('alert')).toBeVisible()
      await expect
        .poll(async () => (await reports()).slice(before).join('\n'))
        .toContain('"kind":"send-failed"')
      const sent = (await reports()).join('\n')
      for (const value of Object.values(values)) {
        expect(sent).not.toContain(value)
      }
    })

    test('with Upstash down, the message still arrives', async ({ page }) => {
      const ip = await openContact(page, lang)
      await fetch(`${contactMock}/__upstash/down?ipKey=${ipKey(ip)}`)
      const values = await fillForm(page, lang)
      await submit(page, lang)
      await expect(
        section(page).locator('[data-contact-success]').getByRole('status'),
      ).toHaveText(texts.success)
      expect(await emailsWith(values.message)).toHaveLength(1)
    })
  })

  test.describe(`${lang}: without JavaScript`, () => {
    test.use({ javaScriptEnabled: false })

    test('the form is hidden; the e-mail, links and mailto: copy work', async ({
      page,
    }) => {
      await page.goto(`/${lang}`)
      await expect(form(page)).toBeHidden()
      const fallback = section(page).locator('[data-contact-fallback]')
      await expect(fallback).toHaveText(withEmail(texts.noScript))
      await expect(
        fallback.getByRole('link', { name: ownerEmail }),
      ).toHaveAttribute('href', `mailto:${ownerEmail}`)
      await expect(
        section(page).getByRole('button', { name: dict.contact.copyEmail }),
      ).toBeHidden()
      await expect(
        section(page).getByRole('link', { name: dict.contact.copyEmail }),
      ).toHaveAttribute('href', `mailto:${ownerEmail}`)
      await expect(
        section(page).getByRole('link', { name: dict.contact.linkedin }),
      ).toBeVisible()
      await expect(
        section(page)
          .getByRole('list', { name: dict.cv.button })
          .getByRole('link'),
      ).toHaveCount(2)
    })
  })
}

test.describe('Contact layout', () => {
  // No smooth scrolling to #contact while boxes are measured.
  test.use({ reducedMotion: 'reduce' })

  const title = (page: Page) => section(page).getByRole('heading', { level: 2 })

  test('375px: one column, the title, the form, then the links', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await openContact(page, 'pt')
    const heading = await box(title(page))
    const formArea = await box(
      section(page).locator('[data-contact-form-area]'),
    )
    const links = await box(section(page).locator('[data-contact-links]'))
    expect(formArea.x).toBe(heading.x)
    expect(links.x).toBe(formArea.x)
    expect(formArea.y).toBeGreaterThan(heading.y + heading.height)
    expect(links.y).toBeGreaterThan(formArea.y + formArea.height)
  })

  for (const width of [768, 1280]) {
    test(`${width}px: title, links and résumé left, form right at the title's height`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await openContact(page, 'en')
      const heading = await box(title(page))
      const formArea = await box(
        section(page).locator('[data-contact-form-area]'),
      )
      const links = await box(section(page).locator('[data-contact-links]'))
      expect(formArea.y).toBe(heading.y)
      expect(links.x).toBe(heading.x)
      expect(links.y).toBeGreaterThan(heading.y + heading.height)
      expect(formArea.x).toBeGreaterThan(links.x + links.width)
    })
  }

  test('everything sits in one card with a border and a shadow', async ({
    page,
  }) => {
    await openContact(page, 'en')
    const card = section(page).locator('[data-contact-card]')
    await expect(card).toHaveCSS('border-top-style', 'solid')
    await expect(card).toHaveCSS('border-top-width', '1px')
    expect(
      await card.evaluate((element) => getComputedStyle(element).boxShadow),
    ).not.toBe('none')
    for (const part of [
      title(page),
      section(page).locator('[data-contact-form-area]'),
      section(page).locator('[data-contact-links]'),
    ]) {
      const outer = await box(card)
      const inner = await box(part)
      expect(inner.x).toBeGreaterThanOrEqual(outer.x)
      expect(inner.y).toBeGreaterThanOrEqual(outer.y)
      expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width)
      expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height)
    }
  })

  for (const width of [375, 768, 1280]) {
    test(`${width}px: nothing overflows, with the widget and errors`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await openContact(page, 'pt')
      await submit(page, 'pt')
      await form(page).getByLabel(dictionaries.pt.contact.form.name).focus()
      await expect(form(page).locator('[data-turnstile] input')).toHaveCount(1)
      // The widget (300 px wide, like Turnstile's) fits inside the form.
      const widget = await box(form(page).locator('[data-turnstile]'))
      const formBox = await box(form(page))
      expect(widget.x + widget.width).toBeLessThanOrEqual(
        formBox.x + formBox.width,
      )
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width)
    })
  }
})

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme, reducedMotion: 'reduce' })

    for (const lang of langs) {
      const texts = dictionaries[lang].contact.form

      for (const width of [375, 768, 1280]) {
        test(`${lang} ${width}px: no axe violations, empty and with errors`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 800 })
          await openContact(page, lang)
          await expectNoViolations(page)
          await submit(page, lang)
          await expect(form(page).getByLabel(texts.name)).toBeFocused()
          await expectNoViolations(page)
        })
      }

      test(`${lang}: no axe violations with a send error and on success`, async ({
        page,
      }) => {
        await openContact(page, lang)
        await fillForm(page, lang, { name: resendFailureName })
        await submit(page, lang)
        await expect(form(page).getByRole('alert')).toBeVisible()
        await expectNoViolations(page)
        await form(page).getByLabel(texts.name).fill('Ada Lovelace')
        await submit(page, lang)
        await expect(
          section(page).locator('[data-contact-success]'),
        ).toBeVisible()
        await expectNoViolations(page)
      })
    }

    test('fields use border-input, errors use error, focus is visible', async ({
      page,
    }) => {
      await openContact(page, 'en')
      const tokens = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement)
        const probe = document.createElement('div')
        document.body.append(probe)
        const resolve = (name: string) => {
          probe.style.color = style.getPropertyValue(name)
          return getComputedStyle(probe).color
        }
        return {
          borderInput: resolve('--border-input'),
          error: resolve('--error'),
          focus: resolve('--focus'),
        }
      })
      const texts = dictionaries.en.contact.form
      const message = form(page).getByLabel(texts.message)
      await expect(message).toHaveCSS('border-top-color', tokens.borderInput)
      await submit(page, 'en')
      const name = form(page).getByLabel(texts.name)
      await expect(name).toHaveCSS('border-top-color', tokens.error)
      await expect(form(page).getByText(texts.errors.name)).toHaveCSS(
        'color',
        tokens.error,
      )
      // Keyboard focus: 2 px outline in the focus colour.
      await page.keyboard.press('Tab')
      const email = form(page).getByLabel(texts.email)
      await expect(email).toBeFocused()
      await expect(email).toHaveCSS('outline-color', tokens.focus)
      await expect(email).toHaveCSS('outline-width', '2px')
    })
  })
}

test.describe('Contact keys', () => {
  test('never reach the browser', async ({ request }) => {
    const secrets = Object.values(e2eContactSecrets)
    for (const lang of langs) {
      const html = await (await request.get(`/${lang}`)).text()
      for (const secret of secrets) expect(html).not.toContain(secret)
    }
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        return statSync(path).isDirectory() ? files(path) : [path]
      })
    // Sentry runs on the server only: neither its key nor its code.
    const serverOnly = [...secrets, '__SENTRY__', 'sentry.javascript']
    const leaks = files('.next/static').filter((path) => {
      const content = readFileSync(path)
      return serverOnly.some((text) => content.includes(text))
    })
    expect(leaks).toEqual([])
  })

  test('the pages stay static with the Server Action', async ({ request }) => {
    for (const lang of langs) {
      const response = await request.get(`/${lang}`)
      expect(response.headers()['cache-control']).toContain('s-maxage=3600')
    }
    const manifest = JSON.parse(
      readFileSync('.next/prerender-manifest.json', 'utf8'),
    ) as { routes: Record<string, unknown> }
    expect(Object.keys(manifest.routes)).toEqual(
      expect.arrayContaining(['/pt', '/en']),
    )
  })
})
