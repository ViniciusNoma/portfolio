import { randomBytes } from 'node:crypto'

import { expect, type Page } from '@playwright/test'

import en from '../../src/app/[lang]/dictionaries/en.json' with { type: 'json' }
import pt from '../../src/app/[lang]/dictionaries/pt.json' with { type: 'json' }
import { contactMock, type SentEmail } from './contact-mock'
import { fakeTurnstile } from './fake-turnstile'

export const dictionaries = { pt, en }
export type Lang = keyof typeof dictionaries
export const ownerEmail = 'viniciusnoma.developer@gmail.com'

export const section = (page: Page) => page.locator('section#contact')
export const form = (page: Page) => section(page).locator('form')

/** A documentation-range IPv6 per test, so the per-IP limit never leaks between tests. */
export const uniqueIp = () =>
  `2001:db8::${randomBytes(8).toString('hex').match(/.{4}/g)!.join(':')}`

/** Opens the page as a visitor from `ip`, with the fake Turnstile widget. */
export async function openContact(
  page: Page,
  lang: Lang,
  { ip = uniqueIp(), failTurnstile = false } = {},
) {
  await fakeTurnstile(page, { fail: failTurnstile })
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': ip })
  // A fresh load, even when the page is already at /<lang>#contact.
  if (page.url() !== 'about:blank') await page.goto('about:blank')
  await page.goto(`/${lang}#contact`)
  return ip
}

/** Fills the three fields; a unique message identifies the e-mail in the mock. */
export async function fillForm(
  page: Page,
  lang: Lang,
  values: { name?: string; email?: string; message?: string } = {},
) {
  const texts = dictionaries[lang].contact.form
  const filled = {
    name: values.name ?? 'Ada Lovelace',
    email: values.email ?? 'ada@example.com',
    message:
      values.message ?? `Hello from the e2e tests, ${crypto.randomUUID()}.`,
  }
  await form(page).getByLabel(texts.name).fill(filled.name)
  await form(page).getByLabel(texts.email).fill(filled.email)
  await form(page).getByLabel(texts.message).fill(filled.message)
  // The widget loads on the first focus inside the form.
  await expect(
    form(page).locator('[data-turnstile] input[name="cf-turnstile-response"]'),
  ).toHaveCount(1)
  return filled
}

export const submit = (page: Page, lang: Lang) =>
  form(page)
    .getByRole('button', { name: dictionaries[lang].contact.form.submit })
    .click()

export async function sentEmails(): Promise<SentEmail[]> {
  return (await fetch(`${contactMock}/__emails`)).json() as Promise<SentEmail[]>
}

export const emailsWith = async (message: string) =>
  (await sentEmails()).filter((email) => email.text.includes(message))

/** A dictionary text with the `{email}` slot filled in. */
export const withEmail = (text: string) => text.replace('{email}', ownerEmail)
