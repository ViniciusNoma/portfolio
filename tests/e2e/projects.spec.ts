import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { expect, test, type Locator, type Page } from '@playwright/test'

import en from '../../src/app/[lang]/dictionaries/en.json' with { type: 'json' }
import pt from '../../src/app/[lang]/dictionaries/pt.json' with { type: 'json' }
import { projectExtras } from '../../src/content/projects'
import { e2eGithubToken } from '../support/github-mock'
import fixture from '../support/github-pinned.json' with { type: 'json' }

// The build behind these tests fetched `github-pinned.json` from the local mock.
const dictionaries = { pt, en }
const repos = fixture.data.user.pinnedItems.nodes
const names = repos.map((repo) => repo.name)
const profile = 'https://github.com/ViniciusNoma'

const section = (page: Page) => page.locator('section#projects')
const card = (page: Page, name: string) =>
  section(page).locator(`[data-project="${name}"]`)

/** 1×1 PNG served in place of the optimised GitHub preview image. */
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
)
const stubPreviewImages = (page: Page) =>
  page.route('**/_next/image?**', (route) =>
    route.fulfill({ contentType: 'image/png', body: png }),
  )

type Box = { x: number; y: number; width: number; height: number }

// Keeps the Next.js image optimiser from fetching the fixture image from GitHub.
test.beforeEach(({ page }) => stubPreviewImages(page))

async function box(locator: Locator): Promise<Box> {
  const rect = await locator.boundingBox()
  expect(rect).not.toBeNull()
  return rect!
}

for (const lang of ['pt', 'en'] as const) {
  const dict = dictionaries[lang]
  const stars = (count: number) =>
    (count === 1 ? dict.projects.stars.one : dict.projects.stars.other).replace(
      '{count}',
      String(count),
    )

  test.describe(`${lang}: Projects`, () => {
    test('the cards are in the initial HTML, in profile order', async ({
      request,
    }) => {
      const html = await (await request.get(`/${lang}`)).text()
      const positions = names.map((name) =>
        html.indexOf(`data-project="${name}"`),
      )
      expect(positions.every((position) => position > 0)).toBe(true)
      expect(positions).toEqual([...positions].sort((a, b) => a - b))
      expect(html).not.toContain('data-projects-empty')
    })

    test('shows each pinned repository as a card', async ({ page }) => {
      await page.goto(`/${lang}`)
      await expect(
        section(page).getByRole('heading', {
          level: 2,
          name: dict.nav.projects,
        }),
      ).toBeVisible()
      await expect(section(page).getByRole('heading', { level: 3 })).toHaveText(
        names,
      )
      await expect(section(page).getByRole('article')).toHaveCount(names.length)

      // A complete card.
      const go = card(page, 'sample-go-api')
      await expect(go).toContainText('Sample Go API used by the tests.')
      await expect(go.locator('[data-project-language]')).toHaveText(
        `${dict.projects.language} Go`,
      )
      await expect(
        go.locator('[data-project-language] > span[aria-hidden]'),
      ).toHaveCSS('background-color', 'rgb(0, 173, 216)')
      await expect(
        go
          .getByRole('list', { name: dict.projects.topics })
          .getByRole('listitem'),
      ).toHaveText(['rest-api', 's3', 'tdd', 'clean-architecture', 'openapi'])
      await expect(go.locator('[data-project-stars]')).toHaveText(stars(3))
      const code = go.getByRole('link', {
        name: `${dict.projects.code} sample-go-api`,
      })
      await expect(code).toHaveAttribute(
        'href',
        'https://github.com/ViniciusNoma/sample-go-api',
      )
      await expect(code).toHaveAttribute('target', '_blank')
      await expect(
        go.getByRole('link', { name: `${dict.projects.demo} sample-go-api` }),
      ).toHaveAttribute('href', 'https://sample-go-api.example.com/')
      const image = go.locator('img')
      await expect(image).toHaveAttribute('alt', '')
      await expect(image).toHaveAttribute(
        'src',
        /^\/_next\/image\?url=https%3A%2F%2Frepository-images\.githubusercontent\.com/,
      )
      await expect(image).toBeVisible()

      // No stars, no homepage, GitHub's automatic image: none of them shown.
      const web = card(page, 'sample-web-app')
      await expect(web.locator('[data-project-stars]')).toHaveCount(0)
      await expect(
        web.getByRole('link', { name: new RegExp(`^${dict.projects.demo}`) }),
      ).toHaveCount(0)
      await expect(web.locator('img')).toHaveCount(0)

      // No description, language or topics: the card still renders.
      const bare = card(page, 'sample-without-description')
      await expect(bare.locator('p').first()).toHaveText(stars(1))
      await expect(bare.locator('[data-project-language]')).toHaveCount(0)
      await expect(bare.getByRole('list')).toHaveCount(0)
      await expect(
        bare.getByRole('link', { name: new RegExp(`^${dict.projects.code}`) }),
      ).toBeVisible()

      // An unsafe homepage and an image from another host are dropped.
      const long = card(
        page,
        'sample-with-a-rather-long-repository-name-for-wrapping',
      )
      await expect(long.getByRole('link')).toHaveCount(1)
      await expect(long.locator('img')).toHaveCount(0)
      await expect(long.locator('[data-project-language]')).toHaveText(
        `${dict.projects.language} Shell`,
      )
    })

    test('ends with a link to every repository on GitHub', async ({ page }) => {
      await page.goto(`/${lang}`)
      const link = section(page).getByRole('link', {
        name: dict.projects.seeAll,
      })
      await expect(link).toHaveAttribute('href', profile)
      await expect(link).toHaveAttribute('target', '_blank')
      // It comes after the last card.
      const last = await box(card(page, names.at(-1)!))
      expect((await box(link)).y).toBeGreaterThan(last.y + last.height)
    })

    test('the Go API card shows its own text and inspection links', async ({
      page,
    }) => {
      const name = 'go-s3-upload-api'
      const extra = projectExtras[name]!
      await page.goto(`/${lang}`)
      const go = card(page, name)
      await expect(go).toContainText(extra.description[lang])
      await expect(go).not.toContainText('GitHub description')
      await expect(go).toContainText(extra.problemSolution!.problem[lang])
      await expect(go).toContainText(extra.problemSolution!.solution[lang])
      // The chosen topics, not the ones that repeat the language.
      await expect(
        go
          .getByRole('list', { name: dict.projects.topics })
          .getByRole('listitem'),
      ).toHaveText([...extra.topics!])

      const links = go
        .getByRole('list', { name: dict.projects.inspect })
        .getByRole('link')
      await expect(links).toHaveCount(extra.links!.length)
      for (const [index, { kind, url }] of extra.links!.entries()) {
        const link = links.nth(index)
        // The name makes sense in a list of links, away from the card.
        await expect(link).toHaveAccessibleName(
          `${dict.projects.links[kind]} ${name}`,
        )
        await expect(link).toHaveAttribute('href', url)
        await expect(link).toHaveAttribute('target', '_blank')
      }

      // Keyboard: Tab goes through the links in order, each with a visible outline.
      await links.first().focus()
      for (let index = 0; index < extra.links!.length; index++) {
        if (index > 0) await page.keyboard.press('Tab')
        await expect(links.nth(index)).toBeFocused()
        await expect(links.nth(index)).toHaveCSS('outline-style', 'solid')
        await expect(links.nth(index)).toHaveCSS('outline-width', '2px')
      }
      await expect(
        card(page, 'sample-go-api').locator('[data-project-links]'),
      ).toHaveCount(0)
    })

    test('without an entry in projects.ts, cards use the GitHub description', async ({
      page,
    }) => {
      await page.goto(`/${lang}`)
      for (const repo of repos) {
        if (!repo.description || repo.name in projectExtras) continue
        await expect(card(page, repo.name)).toContainText(repo.description)
      }
    })
  })
}

test.describe('Projects layout', () => {
  test('375px: one column', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto('/pt')
    const boxes = await Promise.all(names.map((name) => box(card(page, name))))
    for (const [index, current] of boxes.entries()) {
      expect(current.x).toBe(boxes[0]!.x)
      expect(current.width).toBe(boxes[0]!.width)
      if (index > 0) {
        const previous = boxes[index - 1]!
        expect(current.y).toBeGreaterThan(previous.y + previous.height)
      }
    }
  })

  for (const width of [768, 1280]) {
    test(`${width}px: two columns, the fifth card on the whole row`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/en')
      const [a, b, c, d, e] = await Promise.all(
        names.map((name) => box(card(page, name))),
      )
      // Rows of two, side by side, same height.
      const rows: [Box, Box][] = [
        [a!, b!],
        [c!, d!],
      ]
      for (const [left, right] of rows) {
        expect(right.y).toBe(left.y)
        expect(right.x).toBeGreaterThan(left.x + left.width)
        expect(right.width).toBe(left.width)
        expect(right.height).toBe(left.height)
      }
      expect(c!.y).toBeGreaterThan(a!.y + a!.height)
      // The last card starts at the left and spans both columns.
      expect(e!.x).toBe(a!.x)
      expect(e!.width).toBeCloseTo(b!.x + b!.width - a!.x, 0)
    })
  }

  for (const width of [375, 768, 1280]) {
    test(`${width}px: nothing overflows the page`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/pt')
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width)
      const overflowing = await section(page)
        .locator('[data-project] :not(.sr-only)')
        .evaluateAll(
          (elements) =>
            elements.filter(
              (element) => element.scrollWidth > element.clientWidth + 1,
            ).length,
        )
      expect(overflowing).toBe(0)
    })
  }
})

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme, reducedMotion: 'reduce' })

    test('cards use the palette tokens', async ({ page }) => {
      await page.goto('/en')
      const tokens = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement)
        const probe = document.createElement('div')
        document.body.append(probe)
        const resolve = (name: string) => {
          probe.style.color = style.getPropertyValue(name)
          return getComputedStyle(probe).color
        }
        return {
          border: resolve('--border'),
          borderInput: resolve('--border-input'),
          textMuted: resolve('--text-muted'),
          surface: resolve('--surface'),
        }
      })
      const go = card(page, 'sample-go-api')
      await expect(go).toHaveCSS('border-top-color', tokens.border)
      await expect(go.locator('p').first()).toHaveCSS('color', tokens.textMuted)
      await expect(go.getByRole('listitem').first()).toHaveCSS(
        'background-color',
        tokens.surface,
      )
      await expect(go.getByRole('link').first()).toHaveCSS(
        'border-top-color',
        tokens.borderInput,
      )
    })
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every card and link is there', async ({ page }) => {
    await page.goto('/en')
    await expect(section(page).getByRole('article')).toHaveCount(names.length)
    await expect(
      section(page).getByRole('link', { name: en.projects.seeAll }),
    ).toBeVisible()
  })
})

test.describe('GitHub token', () => {
  test('never reaches the browser', async ({ request }) => {
    for (const lang of ['pt', 'en']) {
      expect(await (await request.get(`/${lang}`)).text()).not.toContain(
        e2eGithubToken,
      )
    }
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        return statSync(path).isDirectory() ? files(path) : [path]
      })
    const leaks = files('.next/static').filter((path) =>
      readFileSync(path).includes(e2eGithubToken),
    )
    expect(leaks).toEqual([])
  })
})

test.describe('ISR', () => {
  test('both pages are static and revalidate every hour', async ({
    request,
  }) => {
    for (const lang of ['pt', 'en']) {
      const response = await request.get(`/${lang}`)
      expect(response.headers()['cache-control']).toContain('s-maxage=3600')
    }
    const manifest = JSON.parse(
      readFileSync('.next/prerender-manifest.json', 'utf8'),
    ) as { routes: Record<string, { initialRevalidateSeconds: number }> }
    expect(manifest.routes['/pt']?.initialRevalidateSeconds).toBe(3600)
    expect(manifest.routes['/en']?.initialRevalidateSeconds).toBe(3600)
  })
})
