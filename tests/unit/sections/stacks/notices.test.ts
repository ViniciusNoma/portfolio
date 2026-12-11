import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import { describe, expect, it } from 'vitest'

import { icons } from '@/sections/stacks/icons'

const notices = readFileSync(
  new URL('../../../../THIRD_PARTY_NOTICES.md', import.meta.url),
  'utf8',
)

interface IconData {
  title: string
  slug?: string
  license?: { type: string }
}

const require = createRequire(import.meta.url)
const data = require('simple-icons/icons.json') as IconData[]

describe('third-party notices', () => {
  it('credit every Simple Icons logo that has its own licence', () => {
    const licensed = data.filter(
      (icon) => icon.slug && icon.slug in icons && icon.license,
    )
    expect(licensed.length).toBeGreaterThan(0)
    for (const icon of licensed) {
      const escaped = icon.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      expect(notices, icon.title).toMatch(
        new RegExp(`^\\| ${escaped} +\\|`, 'm'),
      )
    }
  })

  it('credit Devicon for the logos taken from it', () => {
    const devicon = Object.values(icons).filter(
      (icon) => icon.source === 'devicon',
    )
    expect(devicon.length).toBeGreaterThan(0)
    expect(notices).toContain('Devicon')
    expect(notices).toContain('Copyright (c) 2015 konpa')
  })
})
