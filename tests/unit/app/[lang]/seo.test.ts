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
      'Full Stack Software Engineer, backend e pagamentos. Construí um checkout white label usado por cerca de 20 clientes e reduzi a emissão de certificados de mais de 20 s para 400 ms.',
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
      'Full Stack Software Engineer, backend and payments. Built a white-label checkout used by about 20 clients and cut certificate issuing from over 20 s to 400 ms.',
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
