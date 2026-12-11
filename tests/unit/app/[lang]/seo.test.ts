import { describe, expect, it } from 'vitest'

import { getDictionary } from '@/app/[lang]/dictionaries'
import { homeLanguages, homeMetadata } from '@/app/[lang]/seo'

describe('homeLanguages', () => {
  it('lists pt-BR, en and x-default → /en', () => {
    expect(homeLanguages).toEqual({
      'pt-BR': '/pt',
      en: '/en',
      'x-default': '/en',
    })
  })
})

describe('homeMetadata', () => {
  it('describes /pt in Portuguese', async () => {
    const metadata = homeMetadata(await getDictionary('pt'), 'pt')
    expect(metadata.title).toBe('Portfólio de Vinicius Noma')
    expect(metadata.description).toBe(
      'Full Stack Software Engineer. Ênfase em backend, pagamentos e sistemas distribuídos.',
    )
    expect(metadata.alternates?.canonical).toBe('/pt')
    expect(metadata.openGraph).toMatchObject({
      url: '/pt',
      title: metadata.title,
      description: metadata.description,
      locale: 'pt_BR',
      alternateLocale: ['en_US'],
    })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' })
  })

  it('describes /en in English', async () => {
    const metadata = homeMetadata(await getDictionary('en'), 'en')
    expect(metadata.title).toBe("Vinicius Noma's portfolio")
    expect(metadata.description).toBe(
      'Full Stack Software Engineer. Backend-focused, payments and distributed systems.',
    )
    expect(metadata.alternates?.canonical).toBe('/en')
    expect(metadata.openGraph).toMatchObject({
      url: '/en',
      locale: 'en_US',
      alternateLocale: ['pt_BR'],
    })
  })

  it('leaves the image to opengraph-image.tsx', async () => {
    const metadata = homeMetadata(await getDictionary('en'), 'en')
    expect(metadata.openGraph).not.toHaveProperty('images')
    expect(metadata.twitter).not.toHaveProperty('images')
  })
})
