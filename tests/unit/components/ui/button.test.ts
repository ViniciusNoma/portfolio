import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Button } from '@/components/ui/button'

const look = { variant: 'filled', size: 'large' } as const

describe('Button', () => {
  it('is a link with an href', () => {
    const html = renderToStaticMarkup(
      createElement(Button, { ...look, href: '/pt' }, 'Home'),
    )
    expect(html).toMatch(/^<a href="\/pt" class="[^"]+">Home<\/a>$/)
  })

  it('is a button without one, and keeps its own attributes', () => {
    const html = renderToStaticMarkup(
      createElement(Button, { ...look, type: 'submit', disabled: true }, 'Go'),
    )
    expect(html).toMatch(/^<button type="submit" disabled="" class="[^"]+">/)
  })
})
