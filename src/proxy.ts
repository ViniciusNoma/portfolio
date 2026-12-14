import { match } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'
import { NextResponse, type NextRequest } from 'next/server'

import {
  defaultLocale,
  hasLocale,
  locales,
  type Locale,
} from '@/app/[lang]/dictionaries'
import { cases } from '@/content/cases'
import { LOCALE_COOKIE } from '@/lib/locale-cookie'

/** Cookie `NEXT_LOCALE` → `Accept-Language` → default locale (`en`). */
export function resolveLocale(
  cookieLocale: string | undefined,
  acceptLanguage: string | null,
): Locale {
  if (cookieLocale && hasLocale(cookieLocale)) return cookieLocale

  const languages = new Negotiator({
    headers: { 'accept-language': acceptLanguage ?? undefined },
  })
    .languages()
    .filter((language) => language !== '*')

  try {
    const matched = match(languages, locales, defaultLocale)
    return hasLocale(matched) ? matched : defaultLocale
  } catch {
    // `match` throws on malformed language tags.
    return defaultLocale
  }
}

/** Prerendered 404 page of each locale (`app/[lang]/page-not-found`). */
export const notFoundPath = (locale: Locale) => `/${locale}/page-not-found`

/** `/<locale>/cases/<slug>` and the files below it, such as its Open Graph image. */
const casePage = /^\/(?:pt|en)\/cases\/([^/]+)(?:\/opengraph-image\/[^/]+)?$/

/** A page of a case in `content/cases.ts`, or one of its Open Graph images. */
export function isCasePage(pathname: string): boolean {
  const slug = casePage.exec(pathname)?.[1]
  return slug !== undefined && cases.some((study) => study.slug === slug)
}

/**
 * `/` → redirect to the visitor's locale. A case page passes through: the matcher cannot
 * list the slugs, so the proxy tells a known case from an unknown one. Any other path that reaches the proxy has no page
 * (see `config.matcher`): rewrite it, with a 404 status, to the 404 page of its locale
 * (`/pt/...`, `/en/...`) or, without one (`/es`), of the visitor's locale.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (isCasePage(pathname)) return NextResponse.next()
  const firstSegment = pathname.split('/')[1] ?? ''
  const locale = hasLocale(firstSegment)
    ? firstSegment
    : resolveLocale(
        request.cookies.get(LOCALE_COOKIE)?.value,
        request.headers.get('accept-language'),
      )
  const url = request.nextUrl.clone()

  if (pathname === '/') {
    url.pathname = `/${locale}`
    return NextResponse.redirect(url, 307)
  }

  url.pathname = notFoundPath(locale)
  return NextResponse.rewrite(url, { status: 404 })
}

export const config = {
  // `/`, plus every path that is not a page, a Next.js or Vercel asset, or a file in
  // `public/` (a dot in the path; such a path without a file gets Next.js's plain 404).
  // `/pt`, `/en` and their Open Graph images never run the proxy and stay static; case
  // pages run it and pass through (`isCasePage`). A
  // literal: Next.js reads it statically. A new route without a dot must be excluded
  // here and in tests/unit/proxy.test.ts.
  matcher: ['/', '/((?!_next/|_vercel/|(?:pt|en)(?:/opengraph-image)?$)[^.]+)'],
}
