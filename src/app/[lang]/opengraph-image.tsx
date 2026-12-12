import { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'

import { getDictionary, hasLocale, locales } from './dictionaries'
import person from './dictionaries/en.json'

/** Dark palette (issue #1): `bg`, `text`, `text-muted`, `accent`, `border`. */
const colors = {
  bg: '#09090b',
  text: '#fafafa',
  textMuted: '#a1a1aa',
  accent: '#2dd4bf',
  border: '#27272a',
}

// Name and role are the same in both languages, and `alt` must be a constant.
export const alt = `${person.person.name}, ${person.person.role}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Generated at build, one per locale; the layout's params do not reach this route.
export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

/**
 * Open Graph image of each locale, generated at build:
 * name, role and the hero line in the page's language. Font: Geist, bundled with `next/og`.
 */
export default async function Image({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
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
      <div style={{ fontSize: 88, color: colors.text, letterSpacing: -2 }}>
        {dict.person.name}
      </div>
      <div style={{ marginTop: 16, fontSize: 48, color: colors.accent }}>
        {dict.person.role}
      </div>
      <div
        style={{
          marginTop: 40,
          paddingTop: 40,
          borderTop: `2px solid ${colors.border}`,
          fontSize: 40,
          color: colors.textMuted,
        }}
      >
        {dict.hero.tagline}
      </div>
    </div>,
    size,
  )
}
