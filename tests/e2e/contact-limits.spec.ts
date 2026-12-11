import { expect, test } from '@playwright/test'

import { contactMock } from '../support/contact-mock'
import {
  dictionaries,
  emailsWith,
  fillForm,
  form,
  openContact,
  section,
  submit,
  uniqueIp,
  withEmail,
} from '../support/contact-page'

// Runs alone, after the other specs (see playwright.config.ts): the daily cap is shared.
const setSiteCount = (count: number) =>
  fetch(`${contactMock}/__upstash/site-count?count=${count}`)

test.beforeEach(() => setSiteCount(0))
test.afterAll(() => setSiteCount(0))

for (const lang of ['pt', 'en'] as const) {
  const texts = dictionaries[lang].contact.form

  test(`${lang}: the 4th message in an hour from one IP is refused`, async ({
    page,
  }) => {
    const ip = uniqueIp()
    for (let sent = 1; sent <= 3; sent++) {
      await openContact(page, lang, { ip })
      const values = await fillForm(page, lang)
      await submit(page, lang)
      await expect(
        section(page).locator('[data-contact-success]').getByRole('status'),
      ).toHaveText(texts.success)
      expect(await emailsWith(values.message)).toHaveLength(1)
    }

    await openContact(page, lang, { ip })
    const values = await fillForm(page, lang)
    await submit(page, lang)
    await expect(form(page).getByRole('alert')).toHaveText(
      withEmail(texts.errors.rateLimited),
    )
    await expect(form(page).getByLabel(texts.message)).toHaveValue(
      values.message,
    )
    expect(await emailsWith(values.message)).toEqual([])

    // Another visitor is not affected.
    await openContact(page, lang)
    await fillForm(page, lang)
    await submit(page, lang)
    await expect(section(page).locator('[data-contact-success]')).toBeVisible()
  })

  test(`${lang}: the 51st message of the day gets the send error`, async ({
    page,
  }) => {
    await setSiteCount(50)
    await openContact(page, lang)
    const values = await fillForm(page, lang)
    await submit(page, lang)
    // Same text as a send error: the cap is not revealed.
    await expect(form(page).getByRole('alert')).toHaveText(
      withEmail(texts.errors.sendFailed),
    )
    expect(await emailsWith(values.message)).toEqual([])
  })
}
