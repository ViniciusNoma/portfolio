import { expect, test, type Locator, type Page } from '@playwright/test'

import en from '../../src/app/[lang]/dictionaries/en.json' with { type: 'json' }
import pt from '../../src/app/[lang]/dictionaries/pt.json' with { type: 'json' }
import {
  aboutHighlights,
  allowedAboutNumbers,
  numbersIn,
} from '../support/about-numbers'

const dictionaries = { pt, en }

const jobs = [
  {
    id: 'zro',
    company: 'Z.ro Global Payments',
    period: { pt: 'jul 2025 – atual', en: 'Jul 2025 – Present' },
  },
  {
    id: 'startse',
    company: 'StartSe',
    period: { pt: 'jul 2021 – jul 2025', en: 'Jul 2021 – Jul 2025' },
  },
  {
    id: 'unect',
    company: 'Unect Jr.',
    period: { pt: 'fev 2020 – fev 2021', en: 'Feb 2020 – Feb 2021' },
  },
] as const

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
    test('shows the intro and the location', async ({ page }) => {
      await page.goto(`/${lang}`)
      const section = about(page)
      await expect(
        section.getByRole('heading', { level: 2, name: dict.nav.about }),
      ).toBeVisible()
      await expect(section.locator('[data-about-intro] p')).toHaveText(
        dict.about.intro,
      )
      await expect(section.locator('[data-about-profile]')).toContainText(
        dict.about.location,
      )
    })

    test('highlights the three numbers', async ({ page }) => {
      await page.goto(`/${lang}`)
      const section = about(page)
      await expect(section.locator('[data-about-years]')).toHaveText(
        `${dict.about.years.value}${dict.about.years.label}`,
      )
      // The StartSe results sit inside the StartSe entry.
      const results = section
        .locator('[data-about-job="startse"]')
        .getByRole('list', { name: dict.about.highlightsLabel })
        .getByRole('listitem')
      await expect(results).toHaveText(
        dict.about.jobs.startse.highlights.map(
          ({ value, label }) => `${value}${label}`,
        ),
      )
      expect([
        dict.about.years.value,
        ...dict.about.jobs.startse.highlights.map(({ value }) => value),
      ]).toEqual(aboutHighlights)
      await expect(
        section.getByRole('list', { name: dict.about.highlightsLabel }),
      ).toHaveCount(1)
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

    test('each job shows its period, role, bullets and technologies', async ({
      page,
    }) => {
      await page.goto(`/${lang}`)
      const section = about(page)
      await expect(
        section.getByRole('heading', { level: 3, name: dict.about.experience }),
      ).toBeVisible()
      await expect(section.locator('[data-about-job]')).toHaveCount(3)
      for (const [index, job] of jobs.entries()) {
        const entry = section.locator('[data-about-job]').nth(index)
        const texts = dict.about.jobs[job.id]
        await expect(entry).toHaveAttribute('data-about-job', job.id)
        await expect(entry.locator('[data-about-period]')).toHaveText(
          job.period[lang],
        )
        await expect(entry.getByRole('heading', { level: 4 })).toHaveText(
          `Full Stack Software Engineer · ${job.company}`,
        )
        // The role is in English in both languages.
        await expect(
          entry.getByText('Full Stack Software Engineer', { exact: true }),
        ).toHaveAttribute('lang', 'en')
        await expect(entry.locator('[data-about-bullets] > li')).toHaveText(
          texts.bullets,
        )
        if ('description' in texts) {
          await expect(
            entry.getByText(texts.description, { exact: true }),
          ).toBeVisible()
        }
        await expect(
          entry
            .getByRole('list', { name: dict.about.skillsLabel })
            .getByRole('listitem'),
        ).toHaveText(texts.skills)
      }
      await expect(
        section.locator('[data-about-job="zro"] time'),
      ).toHaveAttribute('datetime', '2025-07')
    })

    test('lists the languages and their levels', async ({ page }) => {
      await page.goto(`/${lang}`)
      const languages = about(page).locator('[data-about-languages]')
      await expect(
        languages.getByRole('heading', {
          level: 3,
          name: dict.about.languages,
        }),
      ).toBeVisible()
      await expect(languages.getByRole('listitem')).toHaveText(
        dict.about.languageLevels.map(({ name, level }) => `${name} ${level}`),
      )
    })

    test('shows education and certifications', async ({ page }) => {
      await page.goto(`/${lang}`)
      const education = about(page).locator('[data-about-education]')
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
  test('375px: one column, photo and years first', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto('/en')
    const section = about(page)
    const profile = await box(section.locator('[data-about-profile]'))
    const intro = await box(section.locator('[data-about-intro]'))
    const timeline = await box(section.locator('[data-about-timeline]'))
    const education = await box(section.locator('[data-about-education]'))
    expect(profile.y + profile.height).toBeLessThanOrEqual(intro.y)
    expect(intro.y + intro.height).toBeLessThanOrEqual(timeline.y)
    expect(timeline.y + timeline.height).toBeLessThanOrEqual(education.y)
    expect((await box(section.getByRole('img'))).width).toBeLessThanOrEqual(96)
    // Each period sits above its job title.
    const job = section.locator('[data-about-job="zro"]')
    const period = await box(job.locator('[data-about-period]'))
    const title = await box(job.getByRole('heading', { level: 4 }))
    expect(period.y + period.height).toBeLessThanOrEqual(title.y)
    // Nothing overflows the viewport.
    const scrollWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    )
    expect(scrollWidth).toBeLessThanOrEqual(375)
  })

  test('768px: photo and years side by side, full-width text', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/en')
    const section = about(page)
    const photo = await box(section.getByRole('img'))
    const years = await box(section.locator('[data-about-years]'))
    const intro = await box(section.locator('[data-about-intro]'))
    expect(years.x).toBeGreaterThanOrEqual(photo.x + photo.width)
    expect(years.y).toBeLessThan(photo.y + photo.height)
    expect(intro.y).toBeGreaterThanOrEqual(photo.y + photo.height)
    expect(intro.x).toBe(photo.x)
    expect(intro.width).toBeGreaterThan(600)
    // The period sits left of the job, on the same line as its title.
    const job = section.locator('[data-about-job="zro"]')
    const period = await box(job.locator('[data-about-period]'))
    const title = await box(job.getByRole('heading', { level: 4 }))
    expect(title.x).toBeGreaterThanOrEqual(period.x + period.width)
    expect(Math.abs(title.y - period.y)).toBeLessThan(12)
  })

  test('1280px: text and experience left; photo and education right', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/en')
    const section = about(page)
    const main = await box(section.locator('[data-about-main]'))
    const profile = await box(section.locator('[data-about-profile]'))
    const education = await box(section.locator('[data-about-education]'))
    for (const right of [profile, education]) {
      expect(right.x).toBeGreaterThanOrEqual(main.x + main.width)
    }
    expect(profile.y).toBe(main.y)
    expect(profile.y + profile.height).toBeLessThanOrEqual(education.y)
    // Lines of at most ~70 characters.
    const intro = section.locator('[data-about-intro]')
    const maxLine = await intro
      .locator('p')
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
    expect((await box(intro)).width).toBeLessThanOrEqual(Math.ceil(maxLine))
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the About section and photo still show', async ({ page }) => {
    await page.goto('/pt')
    const section = about(page)
    await expect(section.locator('[data-about-intro] p').first()).toHaveText(
      pt.about.intro[0]!,
    )
    const photo = section.getByRole('img', { name: pt.about.photoAlt })
    await photo.scrollIntoViewIfNeeded()
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
  })
})
