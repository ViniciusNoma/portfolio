import { useCallback, useEffect, useRef, useState } from 'react'

import { loadTurnstile } from './turnstile-widget'

type Options = {
  siteKey: string
  /** Turnstile's language code for the page. */
  language: string
  /** Load at once, without waiting for `loadWidget`. */
  loadOnMount: boolean
}

/**
 * The Turnstile widget of one form, inside the element that gets `containerRef`. Nothing
 * loads from Cloudflare before `loadWidget` is called, so visitors who never use the form
 * never call it.
 */
export function useTurnstile({ siteKey, language, loadOnMount }: Options) {
  const [wanted, setWanted] = useState(loadOnMount)
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | undefined>(undefined)

  // Rendered in the page's language and theme; re-rendered when the theme changes.
  useEffect(() => {
    const container = containerRef.current
    if (!container || !wanted) return
    let cancelled = false
    const root = document.documentElement
    const render = async () => {
      const turnstile = await loadTurnstile()
      if (cancelled) return
      if (widgetId.current) turnstile.remove(widgetId.current)
      widgetId.current = turnstile.render(container, {
        sitekey: siteKey,
        language,
        theme: root.classList.contains('dark') ? 'dark' : 'light',
        size: 'flexible',
      })
    }
    render().catch((error: unknown) => console.error(error))
    let dark = root.classList.contains('dark')
    const observer = new MutationObserver(() => {
      if (root.classList.contains('dark') === dark) return
      dark = !dark
      render().catch((error: unknown) => console.error(error))
    })
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => {
      cancelled = true
      observer.disconnect()
      if (widgetId.current) window.turnstile?.remove(widgetId.current)
      widgetId.current = undefined
    }
  }, [siteKey, language, wanted])

  const loadWidget = useCallback(() => setWanted(true), [])

  /** Gets a fresh token: a token is good for one check only. */
  const resetWidget = useCallback(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current)
  }, [])

  return { containerRef, loadWidget, resetWidget }
}
