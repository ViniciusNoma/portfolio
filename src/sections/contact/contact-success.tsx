import { useEffect, useRef } from 'react'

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
      <button
        type="button"
        onClick={onSendAnother}
        className="mt-4 inline-flex h-10 items-center rounded-md border border-border-input px-4 text-sm font-medium hover:bg-surface motion-safe:transition-colors motion-safe:duration-150"
      >
        {sendAnotherLabel}
      </button>
    </div>
  )
}
