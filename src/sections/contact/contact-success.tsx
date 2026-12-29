import { useEffect, useRef } from 'react'

import { Button } from '@/components/ui/button'

type Props = {
  message: string
  sendAnotherLabel: string
  onSendAnother: () => void
}

/** Takes the place of the form after a message is sent, and takes the focus with it. */
export function ContactSuccess({
  message,
  sendAnotherLabel,
  onSendAnother,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.focus()
  }, [])

  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-contact-success
      className="rounded-lg border border-border bg-bg p-4 md:p-6"
    >
      <p role="status" className="font-medium text-success">
        {message}
      </p>
      <Button
        type="button"
        onClick={onSendAnother}
        variant="outline"
        size="medium"
        className="mt-4"
      >
        {sendAnotherLabel}
      </Button>
    </div>
  )
}
