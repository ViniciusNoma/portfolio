import { match } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'
import { NextResponse, type NextRequest } from 'next/server'

import {
  defaultLocale,
  hasLocale,
  locales,
  type Locale,
} from '@/app/[lang]/dictionaries'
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

export function proxy(request: NextRequest) {
  const locale = resolveLocale(
    request.cookies.get(LOCALE_COOKIE)?.value,
    request.headers.get('accept-language'),
  )
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}`
  return NextResponse.redirect(url, 307)
}

export const config = {
  // One-page site: only `/` has no locale. Any other unprefixed path (e.g. `/es`) is a 404.
  matcher: '/',
}
