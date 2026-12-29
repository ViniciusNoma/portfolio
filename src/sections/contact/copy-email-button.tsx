'use client'

import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'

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
}: {
  email: string
  label: string
  copiedLabel: string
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
      <Button
        type="button"
        onClick={copy}
        data-copied={copied || undefined}
        variant="outlineOnSurface"
        size="small"
        className="data-copied:text-success"
      >
        {copied ? copiedLabel : label}
      </Button>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ''}
      </span>
    </>
  )
}
