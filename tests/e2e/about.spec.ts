import { expect, test, type Locator, type Page } from '@playwright/test'

import en from '../../src/app/[lang]/dictionaries/en.json' with { type: 'json' }
import pt from '../../src/app/[lang]/dictionaries/pt.json' with { type: 'json' }
import {
  aboutHighlights,
  allowedAboutNumbers,
  numbersIn,
} from '../support/about-numbers'

const dictionaries = { pt, en }

const periods = {
  pt: ['jul 2025 – atual', 'jul 2021 – jul 2025', 'fev 2020 – fev 2021'],
  en: ['Jul 2025 – Present', 'Jul 2021 – Jul 2025', 'Feb 2020 – Feb 2021'],
}

const about = (page: Page) => page.locator('section#about')

async function box(locator: Locator) {
  const rect = await locator.boundingBox()
  expect(rect).not.toBeNull()
  return rect!
}

/** Waits until the photo has loaded, then returns the page's cumulative layout shift. */
async function photoLoadedCls(page: Page, photo: Locator) {
  await photo.scrollIntoViewIfNeeded()
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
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
  const dict = dictionaries[lang]

  test.describe(`${lang}: About`, () => {
    test('shows the full LinkedIn text and the location', async ({ page }) => {
      await page.goto(`/${lang}`)
      const section = about(page)
      await expect(
        section.getByRole('heading', { level: 2, name: dict.nav.about }),
      ).toBeVisible()
      await expect(section.locator('[data-about-bio] p')).toHaveText([
        ...dict.about.bio,
        dict.about.location,
      ])
    })

    test('highlights the three numbers', async ({ page }) => {
      await page.goto(`/${lang}`)
      const items = about(page)
        .getByRole('list', { name: dict.about.highlightsLabel })
        .getByRole('listitem')
      await expect(items).toHaveText(
        dict.about.highlights.map(({ value, label }) => `${value}${label}`),
      )
      expect(dict.about.highlights.map(({ value }) => value)).toEqual(
        aboutHighlights,
      )
    })

    test('every number on the section comes from the experience notes', async ({
      page,
    }) => {
      await page.goto(`/${lang}`)
      const text = await about(page).innerText()
      expect(
        numbersIn(text).filter((n) => !allowedAboutNumbers.has(n)),
      ).toEqual([])
    })

    test('shows the timeline, education and certifications', async ({
      page,
    }) => {
      await page.goto(`/${lang}`)
      const section = about(page)
      const timeline = section.locator('[data-about-timeline]')
      await expect(
        timeline.getByRole('heading', { name: dict.about.experience }),
      ).toBeVisible()
      const jobs = timeline.getByRole('listitem')
      await expect(jobs).toHaveCount(3)
      const companies = ['Z.ro Global Payments', 'StartSe', 'Unect Jr.']
      for (const [index, company] of companies.entries()) {
        const job = jobs.nth(index)
        await expect(job).toContainText(company)
        await expect(job).toContainText(periods[lang][index]!)
        // The role is in English in both languages.
        const role = job.getByText('Full Stack Software Engineer', {
          exact: true,
        })
        await expect(role).toHaveAttribute('lang', 'en')
      }
      await expect(jobs.first().locator('time')).toHaveAttribute(
        'datetime',
        '2025-07',
      )

      const education = section.locator('[data-about-education]')
      await expect(
        education.getByRole('heading', { name: dict.about.education }),
      ).toBeVisible()
      await expect(education).toContainText(dict.about.degree)
      await expect(education).toContainText('UTFPR · 2017–2023')
      await expect(
        education.getByRole('heading', { name: dict.about.certifications }),
      ).toBeVisible()
      await expect(education).toContainText('JLPT N1')
      await expect(education).toContainText(dict.about.jlpt)
      await expect(education).not.toContainText('AWS')
    })

    test('the photo has a translated alt and causes no layout shift', async ({
      page,
    }) => {
      await page.goto(`/${lang}`)
      const photo = about(page).getByRole('img', { name: dict.about.photoAlt })
      await expect(photo).toHaveAttribute('width', '160')
      await expect(photo).toHaveAttribute('height', '160')
      expect(await photoLoadedCls(page, photo)).toBe(0)
    })
  })
}

test.describe('About layout', () => {
  test('375px: one column, photo and numbers first', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto('/en')
    const section = about(page)
    const photo = await box(section.getByRole('img'))
    const numbers = await box(section.getByRole('list', { name: 'Highlights' }))
    const bio = await box(section.locator('[data-about-bio]'))
    const timeline = await box(section.locator('[data-about-timeline]'))
    const education = await box(section.locator('[data-about-education]'))
    expect(photo.y + photo.height).toBeLessThanOrEqual(numbers.y)
    expect(numbers.y + numbers.height).toBeLessThanOrEqual(bio.y)
    expect(bio.y + bio.height).toBeLessThanOrEqual(timeline.y)
    expect(timeline.y + timeline.height).toBeLessThanOrEqual(education.y)
    expect(photo.width).toBeLessThanOrEqual(96)
    // Nothing overflows the viewport.
    const scrollWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    )
    expect(scrollWidth).toBeLessThanOrEqual(375)
  })

  test('768px: photo and numbers side by side, full-width text', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/en')
    const section = about(page)
    const photo = await box(section.getByRole('img'))
    const numbers = await box(section.getByRole('list', { name: 'Highlights' }))
    const bio = await box(section.locator('[data-about-bio]'))
    expect(numbers.x).toBeGreaterThanOrEqual(photo.x + photo.width)
    expect(numbers.y).toBeLessThan(photo.y + photo.height)
    expect(bio.y).toBeGreaterThanOrEqual(photo.y + photo.height)
    // The text starts at the photo's left edge and takes the content width.
    expect(bio.x).toBe(photo.x)
    expect(bio.width).toBeGreaterThan(600)
    const items = section
      .getByRole('list', { name: 'Highlights' })
      .getByRole('listitem')
    const [first, last] = [await box(items.first()), await box(items.last())]
    expect(first.y).toBe(last.y)
  })

  test('1280px: text left; photo, numbers, timeline and education right', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/en')
    const section = about(page)
    const bio = await box(section.locator('[data-about-bio]'))
    const profile = await box(section.locator('[data-about-profile]'))
    const timeline = await box(section.locator('[data-about-timeline]'))
    const education = await box(section.locator('[data-about-education]'))
    for (const right of [profile, timeline, education]) {
      expect(right.x).toBeGreaterThanOrEqual(bio.x + bio.width)
    }
    expect(profile.y).toBe(bio.y)
    expect(profile.y + profile.height).toBeLessThanOrEqual(timeline.y)
    expect(timeline.y + timeline.height).toBeLessThanOrEqual(education.y)
    // Lines of at most ~70 characters.
    const maxLine = await section
      .locator('[data-about-bio] p')
      .first()
      .evaluate((paragraph) => {
        const probe = document.createElement('span')
        probe.textContent = '0'.repeat(70)
        probe.style.whiteSpace = 'nowrap'
        paragraph.append(probe)
        const width = probe.getBoundingClientRect().width
        probe.remove()
        return width
      })
    expect(bio.width).toBeLessThanOrEqual(Math.ceil(maxLine))
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the About section and photo still show', async ({ page }) => {
    await page.goto('/pt')
    const section = about(page)
    await expect(section.locator('[data-about-bio] p').first()).toHaveText(
      pt.about.bio[0]!,
    )
    const photo = section.getByRole('img', { name: pt.about.photoAlt })
    await photo.scrollIntoViewIfNeeded()
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
  })
})
