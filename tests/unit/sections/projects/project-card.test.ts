import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { getDictionary } from '@/app/[lang]/dictionaries'
import type { ProjectLink } from '@/content/projects'
import type { ProjectCard as Card } from '@/sections/projects/pinned-repositories'
import { ProjectCard } from '@/sections/projects/project-card'

const card = (links: readonly ProjectLink[]): Card => ({
  name: 'sample',
  description: null,
  url: 'https://github.com/ViniciusNoma/sample',
  demoUrl: null,
  stars: null,
  language: null,
  topics: [],
  imageUrl: null,
  problemSolution: null,
  highlight: null,
  links,
})

describe('ProjectCard links', () => {
  it.each(['pt', 'en'] as const)(
    '%s: names each link with its label and the repository',
    async (lang) => {
      const dict = await getDictionary(lang)
      const html = renderToStaticMarkup(
        ProjectCard({
          card: card([{ kind: 'run', url: 'https://example.com/readme' }]),
          dict,
          lang,
        }),
      )
      expect(html).toContain(dict.projects.inspect)
      expect(html).toContain('href="https://example.com/readme"')
      expect(html).toContain(
        `${dict.projects.links.run}<span class="sr-only"> sample</span>`,
      )
    },
  )

  it('shows no list for a repository without links', async () => {
    const dict = await getDictionary('en')
    const html = renderToStaticMarkup(
      ProjectCard({ card: card([]), dict, lang: 'en' }),
    )
    expect(html).not.toContain('data-project-links')
    expect(html).not.toContain(dict.projects.inspect)
  })
})
