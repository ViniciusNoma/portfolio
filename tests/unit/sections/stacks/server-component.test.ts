import { readdirSync, readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const folder = new URL('../../../../src/sections/stacks/', import.meta.url)

describe('Stacks section', () => {
  it('is made of Server Components only (no "use client")', () => {
    const files = readdirSync(folder)
    expect(files).toContain('stacks.tsx')
    for (const file of files) {
      const source = readFileSync(new URL(file, folder), 'utf8')
      expect(source, file).not.toMatch(/^\s*['"]use client['"]/m)
    }
  })
})
