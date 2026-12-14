import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { locales } from '@/app/[lang]/dictionaries'
import {
  LatamPaymentRailsDiagram,
  latamPaymentRailsDescription,
} from '@/content/diagrams/latam-payment-rails'

const render = (lang: (typeof locales)[number]) =>
  renderToStaticMarkup(createElement(LatamPaymentRailsDiagram, { lang }))

const states = {
  pt: ['autorizado', 'recusado', 'expirado', 'liquidado'],
  en: ['authorized', 'declined', 'expired', 'settled'],
}

describe.each(locales)('LATAM payment rails diagram, %s', (lang) => {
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
    const svg = render(lang)
    const description = latamPaymentRailsDescription[lang]
    for (const name of ['Paysafe', 'Monnet', 'NATS', ...states[lang]]) {
      expect(svg).toContain(name)
      expect(description).toContain(name)
    }
  })
})
