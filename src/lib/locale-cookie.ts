/** Read by `proxy.ts` before `Accept-Language`; written by the language switcher. */
export const LOCALE_COOKIE = 'NEXT_LOCALE'

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

/** `document.cookie` value that remembers the chosen locale for one year. */
export function localeCookie(locale: string): string {
  return `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; Path=/; Max-Age=${ONE_YEAR_IN_SECONDS}; SameSite=Lax`
}

/** Browser only: remembers the chosen locale for the next visit to `/`. */
export function rememberLocale(locale: string): void {
  document.cookie = localeCookie(locale)
}

/**
 * URL of the same page in another locale, keeping the section (`/en#projects`). `path` is
 * the rest of the page's path after the locale (`/cases/<slug>`), empty on the home page.
 */
export function localeHref(
  locale: string,
  sectionId: string | null,
  path = '',
): string {
  const page = `/${locale}${path}`
  return sectionId ? `${page}#${sectionId}` : page
}
