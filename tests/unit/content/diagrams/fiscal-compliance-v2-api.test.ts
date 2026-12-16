import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { locales } from '@/app/[lang]/dictionaries'
import {
  FiscalComplianceV2ApiDiagram,
  fiscalComplianceV2ApiDescription,
} from '@/content/diagrams/fiscal-compliance-v2-api'

const render = (lang: (typeof locales)[number]) =>
  renderToStaticMarkup(createElement(FiscalComplianceV2ApiDiagram, { lang }))

// The same steps, in the diagram's labels and in its caption.
const steps = {
  pt: [
    'manter a v1 no ar',
    'nada muda para os integrados',
    'publicar a v2',
    'com a nova opção de cálculo',
    'acompanhar a v2 em produção',
    'a v2 roda sem erros',
    'a v1 continua',
    'as duas versões seguem no ar',
    'desativar a v1',
    'decisão do time',
  ],
  en: [
    'keep v1 running',
    'integrated clients change nothing',
    'release v2',
    'with the new calculation option',
    'follow v2 in production',
    'v2 runs error-free',
    'v1 stays',
    'both versions keep running',
    'retire v1',
    'decision',
  ],
}

describe.each(locales)('fiscal compliance v2 API diagram, %s', (lang) => {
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
    const description = fiscalComplianceV2ApiDescription[lang].toLowerCase()
    for (const step of steps[lang]) {
      expect(svgText).toContain(step)
      expect(description).toContain(step)
    }
  })
})
