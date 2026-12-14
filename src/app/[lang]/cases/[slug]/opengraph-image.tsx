import { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'

import { cases } from '@/content/cases'

import { getDictionary, hasLocale } from '../../dictionaries'
import { ogColors as colors } from '../../og-colors'

const size = { width: 1200, height: 630 }

type ImageParams = { lang: string; slug: string }

const findCase = (slug: string) => cases.find((study) => study.slug === slug)

/** One image per case and locale; its `alt` is the case title in that language. */
export async function generateImageMetadata({
  params,
}: {
  params: ImageParams | Promise<ImageParams>
}) {
  const { lang, slug } = await params
  const study = findCase(slug)
  if (!hasLocale(lang) || !study) return []
  return [{ id: 'og', alt: study.title[lang], size, contentType: 'image/png' }]
}

/**
 * Open Graph image of a case, generated at build: the case title, the company and the
 * result in the page's language, under the owner's name.
 */
export default async function Image({
  params,
}: {
  params: Promise<ImageParams>
}) {
  const { lang, slug } = await params
  const study = findCase(slug)
  if (!hasLocale(lang) || !study) notFound()
  const dict = await getDictionary(lang)

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 96px',
        background: colors.bg,
        borderTop: `16px solid ${colors.accent}`,
      }}
    >
      <div style={{ fontSize: 32, color: colors.textMuted }}>
        {`${dict.person.name} · ${dict.nav.cases}`}
      </div>
      <div
        style={{
          marginTop: 24,
          fontSize: 72,
          color: colors.text,
          letterSpacing: -2,
          lineHeight: 1.1,
        }}
      >
        {study.title[lang]}
      </div>
      <div style={{ marginTop: 16, fontSize: 40, color: colors.accent }}>
        {study.company[lang]}
      </div>
      <div
        style={{
          marginTop: 40,
          paddingTop: 40,
          borderTop: `2px solid ${colors.border}`,
          fontSize: 36,
          color: colors.textMuted,
        }}
      >
        {study.result.text[lang]}
      </div>
    </div>,
    size,
  )
}
