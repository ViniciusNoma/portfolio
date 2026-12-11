import type { Page } from '@playwright/test'

import { failToken, passToken } from './contact-mock'

/**
 * Serves a fake Turnstile script in place of Cloudflare's: each widget adds the hidden
 * `cf-turnstile-response` field with `passToken` (or `failToken` with `{ fail: true }`)
 * and records its options and resets in `data-*` attributes of its container.
 */
export async function fakeTurnstile(page: Page, { fail = false } = {}) {
  const token = fail ? failToken : passToken
  await page.route(
    'https://challenges.cloudflare.com/turnstile/v0/api.js**',
    (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: `(() => {
  const widgets = {}
  let next = 0
  window.turnstile = {
    render(container, options) {
      const id = 'widget-' + ++next
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = 'cf-turnstile-response'
      input.value = ${JSON.stringify(token)}
      // Turnstile's flexible widget is at least 300 px wide and 65 px high.
      const frame = document.createElement('div')
      frame.style.cssText = 'width: 300px; height: 65px'
      container.replaceChildren(frame, input)
      container.dataset.sitekey = options.sitekey
      container.dataset.theme = options.theme
      container.dataset.language = options.language
      container.dataset.resets = '0'
      widgets[id] = { container, input }
      return id
    },
    reset(id) {
      const widget = widgets[id]
      if (!widget) return
      widget.container.dataset.resets = String(Number(widget.container.dataset.resets) + 1)
    },
    remove(id) {
      widgets[id]?.container.replaceChildren()
      delete widgets[id]
    },
  }
})()`,
      }),
  )
}
