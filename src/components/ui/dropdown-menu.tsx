'use client'

import * as RadixDropdownMenu from '@radix-ui/react-dropdown-menu'
import type { ComponentProps } from 'react'

/**
 * Non-modal: a modal menu hides the rest of the page with `aria-hidden` while it
 * is open, and the page stays usable around a two-item menu anyway.
 */
export function DropdownMenu(
  props: Omit<ComponentProps<typeof RadixDropdownMenu.Root>, 'modal'>,
) {
  return <RadixDropdownMenu.Root modal={false} {...props} />
}

export const DropdownMenuTrigger = RadixDropdownMenu.Trigger

/**
 * Arrow keys move between items; `Esc` and a click outside close it and focus the
 * trigger. Not portalled: the menu stays inside the landmark of its trigger.
 */
export function DropdownMenuContent({
  className = '',
  sideOffset = 8,
  onCloseAutoFocus,
  ...props
}: ComponentProps<typeof RadixDropdownMenu.Content>) {
  return (
    <RadixDropdownMenu.Content
      sideOffset={sideOffset}
      onCloseAutoFocus={(event) => {
        onCloseAutoFocus?.(event)
        if (event.defaultPrevented) return
        // Radix leaves focus alone after a click outside a non-modal menu. Return it
        // to the trigger, unless the click focused something else.
        event.preventDefault()
        const active = document.activeElement
        if (active && active !== document.body) return
        const content = event.currentTarget as HTMLElement | null
        const triggerId = content?.getAttribute('aria-labelledby')
        if (triggerId) document.getElementById(triggerId)?.focus()
      }}
      className={`z-50 min-w-44 rounded-md border border-border bg-bg p-1 text-text shadow-lg motion-safe:data-[state=open]:animate-[fade-in_150ms_ease-out] ${className}`}
      {...props}
    />
  )
}

export function DropdownMenuItem({
  className = '',
  ...props
}: ComponentProps<typeof RadixDropdownMenu.Item>) {
  return (
    <RadixDropdownMenu.Item
      className={`block cursor-pointer rounded-sm px-3 py-2 text-sm outline-none data-highlighted:bg-surface data-highlighted:outline-2 data-highlighted:outline-offset-[-2px] data-highlighted:outline-focus ${className}`}
      {...props}
    />
  )
}
