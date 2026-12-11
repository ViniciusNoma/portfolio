import { readdirSync, readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { customImageHost } from '@/sections/projects/pinned-repositories'

const folder = new URL('../../../../src/sections/projects/', import.meta.url)
const read = (path: string | URL) => readFileSync(path, 'utf8')

describe('Projects section', () => {
  it('is made of Server Components only (no "use client")', () => {
    const files = readdirSync(folder)
    expect(files).toContain('projects.tsx')
    for (const file of files) {
      expect(read(new URL(file, folder)), file).not.toMatch(
        /^\s*['"]use client['"]/m,
      )
    }
  })

  it('reads the token only in a server-only module', () => {
    const files = readdirSync(folder).filter((file) =>
      read(new URL(file, folder)).includes('GITHUB_TOKEN'),
    )
    expect(files).toEqual(['github.ts'])
    expect(read(new URL('github.ts', folder))).toMatch(
      /^import 'server-only'$/m,
    )
  })

  it('lets next/image load only the custom preview image host', () => {
    const config = read(new URL('../../../../next.config.ts', import.meta.url))
    const hosts = [...config.matchAll(/new URL\('https:\/\/([^/]+)\//g)].map(
      (match) => match[1],
    )
    expect(hosts).toEqual([customImageHost])
  })

  it('revalidates the page every hour', () => {
    const page = read(
      new URL('../../../../src/app/[lang]/page.tsx', import.meta.url),
    )
    expect(page).toMatch(/^export const revalidate = 3600$/m)
  })
})
