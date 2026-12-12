import { readFileSync } from 'node:fs'

/** WCAG 2 relative luminance of a `#rrggbb` colour. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/** WCAG 2 contrast ratio between two `#rrggbb` colours. */
export function contrastRatio(a: string, b: string) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (lighter! + 0.05) / (darker! + 0.05)
}

export type Theme = 'light' | 'dark'

const css = readFileSync(
  new URL('../../src/app/globals.css', import.meta.url),
  'utf8',
)

function tokens(selector: string): Record<string, string> {
  const block = css.match(new RegExp(`^${selector} \\{([^}]*)\\}`, 'm'))?.[1]
  if (!block) throw new Error(`No ${selector} block in globals.css`)
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(
      ([, name, value]) => [name!, value!.toLowerCase()],
    ),
  )
}

/** The palette tokens of each theme, read from `globals.css`. */
export const palette: Record<Theme, Record<string, string>> = {
  light: tokens(':root'),
  dark: tokens('\\.dark'),
}
