import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { locales } from '@/app/[lang]/dictionaries'
import { cvPaths } from '@/content/site'

// The links are live in the header and in Contact: a missing file is a 404 in production.
describe('résumé PDFs', () => {
  it.each(locales)('public/ has the %s file, and it is a PDF', (locale) => {
    const path = cvPaths[locale]
    expect(path).toBe(`/cv/vinicius-noma-fullstack-${locale}.pdf`)

    const file = readFileSync(
      fileURLToPath(new URL(`../../../public${path}`, import.meta.url)),
    )
    expect(file.subarray(0, 5).toString('latin1')).toBe('%PDF-')
    expect(file.subarray(-32).toString('latin1')).toContain('%%EOF')
  })
})
