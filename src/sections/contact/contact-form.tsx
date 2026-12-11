'use client'

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react'

import type { Dictionary } from '@/app/[lang]/dictionaries'

import { sendContactMessage } from './actions'
import { EmailMessage } from './email-message'
import {
  contactFields,
  isFieldValid,
  validateContact,
  type ContactField,
} from './schema'
import { honeypotField, initialContactState } from './state'
import { loadTurnstile } from './turnstile-widget'

export type ContactFormTexts = Dictionary['contact']['form']

type Props = {
  texts: ContactFormTexts
  email: string
  siteKey: string
  /** Turnstile's language code for the page. */
  turnstileLanguage: string
}

function focusField(
  form: HTMLFormElement | null,
  field: ContactField | undefined,
) {
  const element = field && form?.elements.namedItem(field)
  if (element instanceof HTMLElement) element.focus()
}

const inputClass =
  'mt-1.5 block w-full rounded-md border border-border-input bg-bg px-3 md:bg-surface py-2 text-text placeholder:text-text-muted aria-invalid:border-error'

/**
 * The contact form. A new round (after "Send another message") remounts the inner form,
 * which resets the action state, the fields and the Turnstile widget.
 */
export function ContactForm(props: Props) {
  const [round, setRound] = useState(0)
  return (
    <FormRound
      key={round}
      {...props}
      focusOnMount={round > 0}
      onSendAnother={() => setRound((value) => value + 1)}
    />
  )
}

function FormRound({
  texts,
  email,
  siteKey,
  turnstileLanguage,
  focusOnMount,
  onSendAnother,
}: Props & { focusOnMount: boolean; onSendAnother: () => void }) {
  const [state, formAction, pending] = useActionState(
    sendContactMessage,
    initialContactState,
  )
  const [values, setValues] = useState<Record<ContactField, string>>({
    name: '',
    email: '',
    message: '',
  })
  const [invalid, setInvalid] = useState<ContactField[]>([])
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const widgetRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | undefined>(undefined)

  // Fields the server found invalid (normally the client already caught them).
  const serverInvalid = state.status === 'invalid' ? state.invalid : []
  const isInvalid = (field: ContactField) =>
    invalid.includes(field) || serverInvalid.includes(field)

  useEffect(() => {
    if (focusOnMount) focusField(formRef.current, 'name')
  }, [focusOnMount])

  // Turnstile loads on the first focus inside the form, so visitors who never use it
  // never call Cloudflare (and the page loads no third-party script).
  const [turnstileWanted, setTurnstileWanted] = useState(focusOnMount)

  // Turnstile widget, in the page's language and theme; re-rendered when the theme changes.
  useEffect(() => {
    const container = widgetRef.current
    if (!container || !turnstileWanted) return
    let cancelled = false
    const root = document.documentElement
    const render = async () => {
      const turnstile = await loadTurnstile()
      if (cancelled) return
      if (widgetId.current) turnstile.remove(widgetId.current)
      widgetId.current = turnstile.render(container, {
        sitekey: siteKey,
        language: turnstileLanguage,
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
  }, [siteKey, turnstileLanguage, turnstileWanted])

  // After each answer: focus the success message or the first invalid field, and get a
  // fresh Turnstile token (a token is good for one check only).
  useEffect(() => {
    if (state.status === 'idle') return
    if (state.status === 'success') {
      successRef.current?.focus()
      return
    }
    if (state.status === 'invalid')
      focusField(formRef.current, state.invalid[0])
    if (widgetId.current) window.turnstile?.reset(widgetId.current)
  }, [state])

  function onBlur(field: ContactField) {
    const valid = isFieldValid(field, values[field])
    setInvalid((current) =>
      valid
        ? current.filter((item) => item !== field)
        : current.includes(field)
          ? current
          : [...current, field],
    )
  }

  function onChange(field: ContactField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    // Once a field shows an error, it clears as soon as the value is valid.
    if (invalid.includes(field) && isFieldValid(field, value)) {
      setInvalid((current) => current.filter((item) => item !== field))
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validateContact(values)
    if (!validation.success) {
      setInvalid(validation.invalid)
      focusField(formRef.current, validation.invalid[0])
      return
    }
    setInvalid([])
    // Dispatched by hand (not `<form action>`), so React does not reset the fields.
    const data = new FormData(event.currentTarget)
    startTransition(() => formAction(data))
  }

  if (state.status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        data-contact-success
        className="rounded-lg border border-border bg-bg p-4 md:p-6"
      >
        <p role="status" className="font-medium text-success">
          {texts.success}
        </p>
        <button
          type="button"
          onClick={onSendAnother}
          className="mt-4 inline-flex h-10 items-center rounded-md border border-border-input px-4 text-sm font-medium hover:bg-surface motion-safe:transition-colors motion-safe:duration-150"
        >
          {texts.sendAnother}
        </button>
      </div>
    )
  }

  const formError =
    state.status === 'send-failed'
      ? texts.errors.sendFailed
      : state.status === 'rate-limited'
        ? texts.errors.rateLimited
        : state.status === 'verify-failed'
          ? texts.errors.verifyFailed
          : undefined

  const field = (name: ContactField, type: 'text' | 'email' | 'textarea') => {
    const id = `contact-${name}`
    const errorId = `${id}-error`
    const shared = {
      id,
      name,
      value: values[name],
      required: true,
      'aria-invalid': isInvalid(name) || undefined,
      'aria-describedby': isInvalid(name) ? errorId : undefined,
      placeholder: texts.placeholders[name],
      onBlur: () => onBlur(name),
      className: inputClass,
    }
    return (
      <div>
        <label htmlFor={id} className="text-sm font-medium">
          {texts[name]}
        </label>
        {type === 'textarea' ? (
          <textarea
            {...shared}
            rows={6}
            onChange={(event) => onChange(name, event.target.value)}
            className={`${inputClass} resize-y`}
          />
        ) : (
          <input
            {...shared}
            type={type}
            autoComplete={name}
            onChange={(event) => onChange(name, event.target.value)}
          />
        )}
        {isInvalid(name) && (
          <p id={errorId} className="mt-1.5 text-sm text-error">
            {texts.errors[name]}
          </p>
        )}
      </div>
    )
  }

  // Below `md` the form sits straight on the card: the Turnstile widget needs 300 px.
  return (
    <form
      ref={formRef}
      aria-label={texts.label}
      noValidate
      onSubmit={onSubmit}
      onFocus={() => setTurnstileWanted(true)}
      className="relative space-y-5 md:rounded-lg md:border md:border-border md:bg-bg md:p-6"
    >
      {contactFields.map((name) => (
        <div key={name}>
          {field(
            name,
            name === 'message'
              ? 'textarea'
              : name === 'email'
                ? 'email'
                : 'text',
          )}
        </div>
      ))}

      {/* Honeypot: off-screen and out of the tab order and the accessibility tree. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] size-px overflow-hidden"
      >
        <label htmlFor="contact-website">{texts.website}</label>
        <input
          id="contact-website"
          name={honeypotField}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div ref={widgetRef} data-turnstile className="empty:hidden" />

      {formError && (
        <p role="alert" data-contact-error className="text-sm text-error">
          <EmailMessage text={formError} email={email} />
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center rounded-md bg-accent px-5 font-medium text-accent-fg underline-offset-4 hover:underline disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? texts.sending : texts.submit}
      </button>
    </form>
  )
}
