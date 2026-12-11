'use client'

import { useState, type MouseEvent, type ReactNode } from 'react'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { CloseIcon, MenuIcon } from '@/components/ui/icons'

const iconButtonClass =
  'inline-flex size-10 items-center justify-center rounded-md text-text hover:bg-surface motion-safe:transition-colors motion-safe:duration-150'

/** Full-screen menu below `md`. The links arrive from the server as `children`. */
export function MobileMenu({
  openLabel,
  closeLabel,
  title,
  children,
}: {
  openLabel: string
  closeLabel: string
  title: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)

  // Following any link (a section, the other language, a PDF) closes the menu.
  function closeOnLink(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as Element).closest('a')) setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label={openLabel}
        className={`${iconButtonClass} noscript:hidden`}
      >
        <MenuIcon />
      </DialogTrigger>
      <DialogContent>
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <DialogTitle className="font-semibold">{title}</DialogTitle>
          <DialogClose aria-label={closeLabel} className={iconButtonClass}>
            <CloseIcon />
          </DialogClose>
        </div>
        {/* Clicks bubble up from the links; keyboard activation fires `click` too. */}
        <div onClick={closeOnLink} className="px-6 py-8">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
