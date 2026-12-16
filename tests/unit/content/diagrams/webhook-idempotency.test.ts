import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { locales } from '@/app/[lang]/dictionaries'
import {
  WebhookIdempotencyDiagram,
  webhookIdempotencyDescription,
} from '@/content/diagrams/webhook-idempotency'

const render = (lang: (typeof locales)[number]) =>
  renderToStaticMarkup(createElement(WebhookIdempotencyDiagram, { lang }))

// The same steps, in the diagram's labels and in its caption.
const steps = {
  pt: [
    'outra cópia em andamento',
    'esperar a vez',
    'já foi registrada',
    'banco recusa a cópia',
    '1ª barreira',
    '2ª barreira',
    'duplicada',
    'não é processada de novo',
    'registrar e processar',
  ],
  en: [
    'another copy in progress',
    'wait its turn',
    'already recorded',
    'database rejects it',
    '1st barrier',
    '2nd barrier',
    'duplicate',
    'not processed again',
    'record and process',
  ],
}

describe.each(locales)('webhook idempotency diagram, %s', (lang) => {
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
    const description = webhookIdempotencyDescription[lang].toLowerCase()
    for (const step of steps[lang]) {
      expect(svgText).toContain(step)
      expect(description).toContain(step)
    }
  })
})
