import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { notFound } from 'next/navigation'

import { ThemeScript } from '@/components/layout/theme-script'
import { siteUrl } from '@/lib/site-url'

import { getDictionary, hasLocale, htmlLang, locales } from './dictionaries'
import '../globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

// Only the locales below exist; any other `[lang]` is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  // Relative URLs in the metadata of every page (canonical, `hreflang`, Open Graph)
  // resolve against the site's origin.
  return { metadataBase: siteUrl, title: dict.home.title }
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return (
    // The theme script changes the `class` before hydration.
    <html
      lang={htmlLang[lang]}
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-dvh">
        {children}
        <Analytics />
        {/* Temporary: blocks the main thread to prove the Lighthouse check fails. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'const end = Date.now() + 2000; while (Date.now() < end) {}',
          }}
        />
      </body>
    </html>
  )
}
