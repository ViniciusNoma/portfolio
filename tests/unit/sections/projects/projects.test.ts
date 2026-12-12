import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getDictionary } from '@/app/[lang]/dictionaries'
import { getPinnedRepositories } from '@/sections/projects/github'
import { Projects } from '@/sections/projects/projects'

vi.mock('@/sections/projects/github', () => ({
  getPinnedRepositories: vi.fn(),
}))

beforeEach(() => {
  // No pinned repository, no token or an API error at build time.
  vi.mocked(getPinnedRepositories).mockResolvedValue([])
})

describe('Projects empty state', () => {
  it.each(['pt', 'en'] as const)(
    '%s: shows a short text and the GitHub profile link',
    async (lang) => {
      const dict = await getDictionary(lang)
      const html = renderToStaticMarkup(await Projects({ dict, lang }))

      expect(html).toContain('data-projects-empty')
      expect(html).toContain(dict.projects.empty)
      expect(html).toContain(dict.projects.profileLink)
      expect(html).toContain('href="https://github.com/ViniciusNoma"')
      expect(html).not.toContain('data-project=')
      expect(html).not.toContain(dict.projects.seeAll)
    },
  )
})
