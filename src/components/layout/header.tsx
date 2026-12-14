import {
  htmlLang,
  locales,
  type Dictionary,
  type Locale,
} from '@/app/[lang]/dictionaries'
import { MenuIcon } from '@/components/ui/icons'
import { visibleSectionIds } from '@/content/site'

import { CvLinks, CvMenu, cvLinksFor } from './cv-menu'
import { LanguageSwitcher, type LanguageOption } from './language-switcher'
import { MobileMenu } from './mobile-menu'
import { NavLinks, type NavLink } from './nav-links'
import { ThemeToggle } from './theme-toggle'

/**
 * Fixed top bar. Below `md` everything but the name moves into the mobile menu.
 * On a page other than the home page (the 404, a case), `homeHref` points the name and the
 * section links to the home page of that language, and `path` (the page below the locale,
 * such as `/cases/<slug>`) makes the language switcher open the same page.
 */
export function Header({
  dict,
  lang,
  homeHref,
  path,
}: {
  dict: Dictionary
  lang: Locale
  homeHref?: string
  path?: string
}) {
  const navLinks: NavLink[] = visibleSectionIds.map((id) => ({
    id,
    href: `${homeHref ?? ''}#${id}`,
    label: dict.nav[id],
  }))
  const languages: LanguageOption[] = locales.map((locale) => ({
    locale,
    label: dict.language[locale],
    name: dict.language[`${locale}Name`],
    htmlLang: htmlLang[locale],
  }))
  const cvLinks = cvLinksFor(dict, lang)

  const languageSwitcher = (
    <LanguageSwitcher
      label={dict.language.label}
      current={lang}
      options={languages}
      sectionIds={visibleSectionIds}
      path={path}
    />
  )
  const themeToggle = <ThemeToggle label={dict.theme.toggle} />

  // Same content in the mobile dialog and in the no-JS `<details>` fallback.
  const mobileLinks = (
    <div className="flex flex-col gap-8">
      <nav aria-label={dict.nav.label}>
        <NavLinks links={navLinks} className="flex flex-col gap-5 text-xl" />
      </nav>
      <div className="flex items-center gap-4">
        {languageSwitcher}
        {themeToggle}
      </div>
      <CvLinks label={dict.cv.button} links={cvLinks} className="flex" />
    </div>
  )

  return (
    <header
      data-site-header
      className="fixed inset-x-0 top-0 z-40 border-b border-border bg-bg/90 backdrop-blur"
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 md:px-6">
        <a
          href={homeHref ?? '#top'}
          aria-label={homeHref ? dict.header.home : dict.header.backToTop}
          className="shrink-0 rounded-sm font-semibold whitespace-nowrap"
        >
          {dict.person.name}
        </a>

        <div className="hidden items-center gap-4 md:flex lg:gap-6">
          <nav aria-label={dict.nav.label}>
            <NavLinks
              links={navLinks}
              className="flex items-center gap-4 text-sm font-medium lg:gap-6"
            />
          </nav>
          {languageSwitcher}
          {themeToggle}
          <CvMenu label={dict.cv.button} links={cvLinks} />
        </div>

        <div className="md:hidden">
          <MobileMenu
            openLabel={dict.mobileMenu.open}
            closeLabel={dict.mobileMenu.close}
            title={dict.mobileMenu.title}
          >
            {mobileLinks}
          </MobileMenu>
          {/* Without JavaScript the dialog cannot open: a plain disclosure instead. */}
          <details className="hidden noscript:block">
            <summary
              aria-label={dict.mobileMenu.open}
              className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md [&::-webkit-details-marker]:hidden"
            >
              <MenuIcon />
            </summary>
            <div className="absolute inset-x-0 top-16 border-b border-border bg-bg px-6 py-8">
              {mobileLinks}
            </div>
          </details>
        </div>
      </div>
    </header>
  )
}
