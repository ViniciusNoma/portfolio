import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { locales } from '@/app/[lang]/dictionaries'
import {
  CardDataProtectionDiagram,
  cardDataProtectionDescription,
} from '@/content/diagrams/card-data-protection'

const render = (lang: (typeof locales)[number]) =>
  renderToStaticMarkup(createElement(CardDataProtectionDiagram, { lang }))

// The same steps, in the diagram's labels and in its caption.
const steps = {
  pt: [
    'em execução',
    'requisição ou erro http',
    'logger central',
    'mascara cartão e credenciais',
    'sem dado real',
    'no ci',
    'pull request',
    'arquivos de deploy',
    'credencial com valor real',
    'o pr falha',
    'o ci passa',
  ],
  en: [
    'at runtime',
    'request or http error',
    'central logger',
    'masks card data and credentials',
    'no real data',
    'in ci',
    'pull request',
    'deployment files',
    'credential with a real value',
    'the pr fails',
    'ci passes',
  ],
}

describe.each(locales)('card data protection diagram, %s', (lang) => {
  it('is hidden from assistive technology', () => {
    expect(render(lang)).toMatch(/^<svg[^>]* aria-hidden="true"/)
  })

  it('colours every shape with palette tokens only', () => {
    const svg = render(lang)
    expect(svg).not.toMatch(/(fill|stroke)="(?!none)/)
    expect(svg).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i)
    const classes = [...svg.matchAll(/class="([^"]*)"/g)].flatMap(([, list]) =>
      (list ?? '').split(' '),
    )
    const colours = classes.filter((name) => /^(fill|stroke)-/.test(name))
    expect(colours.length).toBeGreaterThan(0)
    for (const colour of new Set(colours))
      expect(colour).toMatch(
        /^(fill|stroke)-(none|surface|text|text-muted|border-input|accent)$/,
      )
  })

  it('names the same steps as its text equivalent', () => {
    // Labels are split over lines, so the SVG text is joined first.
    const svgText = [...render(lang).matchAll(/<text[^>]*>([^<]*)<\/text>/g)]
      .map(([, text]) => text)
      .join(' ')
      .toLowerCase()
    const description = cardDataProtectionDescription[lang].toLowerCase()
    for (const step of steps[lang]) {
      expect(svgText).toContain(step)
      expect(description).toContain(step)
    }
  })
})
