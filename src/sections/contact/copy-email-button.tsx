'use client'

import { useEffect, useState } from 'react'

const copiedForMs = 2000

/**
 * Copies the e-mail address and shows "Copied" for 2 s, announced by a live region.
 * If the clipboard is unavailable or refuses, it opens the `mailto:` link instead.
 * Hidden without JavaScript: the section shows a `mailto:` link in its place.
 */
export function CopyEmailButton({
  email,
  label,
  copiedLabel,
  className = '',
}: {
  email: string
  label: string
  copiedLabel: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), copiedForMs)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        data-copied={copied || undefined}
        className={`${className} data-copied:text-success`}
      >
        {copied ? copiedLabel : label}
      </button>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ''}
      </span>
    </>
  )
}
