'use client'

import * as RadixDialog from '@radix-ui/react-dialog'
import type { ComponentProps } from 'react'

export const Dialog = RadixDialog.Root
export const DialogTrigger = RadixDialog.Trigger
export const DialogClose = RadixDialog.Close
export const DialogTitle = RadixDialog.Title

/** Full-screen panel: traps focus, closes on `Esc`, locks the page scroll. */
export function DialogContent({
  className = '',
  children,
  ...props
}: ComponentProps<typeof RadixDialog.Content>) {
  return (
    <RadixDialog.Portal>
      {/* Radix locks the page scroll through the overlay. */}
      <RadixDialog.Overlay className="fixed inset-0 z-50 bg-bg" />
      <RadixDialog.Content
        // No description: the title and the links are enough.
        aria-describedby={undefined}
        className={`fixed inset-0 z-50 overflow-y-auto bg-bg text-text motion-safe:data-[state=open]:animate-[fade-in_150ms_ease-out] ${className}`}
        {...props}
      >
        {children}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  )
}
