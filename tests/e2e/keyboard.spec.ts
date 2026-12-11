import { expect, test, type Page } from '@playwright/test'

type Stop = {
  name: string
  visible: boolean
  /** Covered by another element, e.g. the fixed header (WCAG 2.4.11). */
  obscured: boolean
  outline: string
}

/** Presses Tab until focus wraps around; returns every element it stopped on. */
async function tabThrough(page: Page): Promise<Stop[]> {
  const stops: Stop[] = []
  for (let i = 0; i < 200; i++) {
    await page.keyboard.press('Tab')
    const stop = await page.evaluate(() => {
      const element = document.activeElement
      if (!element || element === document.body) return null
      const box = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      return {
        name: `${element.tagName.toLowerCase()} "${(
          element.getAttribute('aria-label') ??
          element.textContent ??
          ''
        )
          .trim()
          .slice(0, 40)}"`,
        visible:
          box.width > 0 &&
          box.height > 0 &&
          box.bottom > 0 &&
          box.right > 0 &&
          box.top < innerHeight &&
          box.left < innerWidth &&
          style.visibility !== 'hidden',
        obscured: !element.contains(
          document.elementFromPoint(
            box.left + box.width / 2,
            box.top + box.height / 2,
          ),
        ),
        outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineOffset}`,
      }
    })
    if (!stop) break
    if (stops.length > 0 && stop.name === stops[0]!.name) break
    stops.push(stop)
  }
  return stops
}

// Smooth scrolling would move the element while it is measured.
test.describe('keyboard only', () => {
  test.use({ reducedMotion: 'reduce' })

  for (const lang of ['pt', 'en'] as const) {
    for (const width of [375, 1280]) {
      test(`${lang} ${width}px: every Tab stop is on screen with a visible focus ring`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(`/${lang}`)
        const stops = await tabThrough(page)

        // Header, hero, sections, contact and footer: far more than a handful.
        expect(stops.length).toBeGreaterThan(15)
        expect(stops.filter((stop) => !stop.visible)).toEqual([])
        expect(stops.filter((stop) => stop.obscured)).toEqual([])
        // The focus ring of globals.css: 2 px outline, 2 px offset.
        expect(
          stops.filter((stop) => stop.outline !== 'solid 2px 2px'),
        ).toEqual([])
      })
    }
  }
})

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('nothing moves: no transitions, animations or smooth scrolling', async ({
    page,
  }) => {
    await page.goto('/en')
    const moving = await page.evaluate(() =>
      [...document.querySelectorAll('*')]
        .map((element) => {
          const style = getComputedStyle(element)
          const durations = style.transitionDuration
            .split(',')
            .concat(style.animationDuration.split(','))
            .map((value) => parseFloat(value))
          return durations.some((duration) => duration > 0) ||
            style.animationName !== 'none'
            ? element.tagName.toLowerCase()
            : null
        })
        .filter(Boolean),
    )
    expect(moving).toEqual([])
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  })
})

test('without reduced motion, transitions last 150–200 ms', async ({
  page,
}) => {
  await page.goto('/en')
  const durations = await page.evaluate(() =>
    [...document.querySelectorAll('*')].flatMap((element) =>
      getComputedStyle(element)
        .transitionDuration.split(',')
        .map((value) => parseFloat(value) * 1000)
        .filter((duration) => duration > 0),
    ),
  )
  expect(durations.length).toBeGreaterThan(0)
  expect(durations.filter((ms) => ms < 150 || ms > 200)).toEqual([])
})
