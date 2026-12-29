import {
  htmlLang,
  locales,
  type Dictionary,
  type Locale,
} from '@/app/[lang]/dictionaries'
import { Button, buttonClass } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChevronDownIcon } from '@/components/ui/icons'
import { cvPaths } from '@/content/site'

export interface CvLink {
  href: string
  label: string
  hrefLang: string
}

/** The résumé PDFs, the page's language first (header and Contact section). */
export function cvLinksFor(dict: Dictionary, lang: Locale): CvLink[] {
  return [lang, ...locales.filter((locale) => locale !== lang)].map(
    (locale) => ({
      href: cvPaths[locale],
      label: dict.cv[locale],
      hrefLang: htmlLang[locale],
    }),
  )
}

/**
 * Résumé button with a menu of the PDFs, the page's language first.
 * A Server Component: the client part is the Radix wrapper in `ui/dropdown-menu`.
 * Without JavaScript the menu cannot open, so the two links show side by side.
 */
export function CvMenu({ label, links }: { label: string; links: CvLink[] }) {
  return (
    <>
      <div className="noscript:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            className={buttonClass({ variant: 'filled', size: 'small' })}
          >
            {label}
            <ChevronDownIcon className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {links.map((link) => (
              <DropdownMenuItem key={link.href} asChild>
                <a href={link.href} hrefLang={link.hrefLang} download>
                  {link.label}
                </a>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <CvLinks label={label} links={links} className="hidden noscript:flex" />
    </>
  )
}

/** The PDFs as direct links: the mobile menu and the no-JS fallback. */
export function CvLinks({
  label,
  links,
  className = '',
}: {
  label: string
  links: CvLink[]
  className?: string
}) {
  return (
    <ul aria-label={label} className={`flex-wrap gap-2 ${className}`}>
      {links.map((link) => (
        <li key={link.href}>
          <Button
            href={link.href}
            hrefLang={link.hrefLang}
            download
            variant="outline"
            size="small"
          >
            {link.label}
          </Button>
        </li>
      ))}
    </ul>
  )
}
