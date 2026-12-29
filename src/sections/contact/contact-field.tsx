import type { ContactField } from './schema'

const inputTypes: Record<ContactField, 'text' | 'email' | 'textarea'> = {
  name: 'text',
  email: 'email',
  message: 'textarea',
}

const inputClass =
  'mt-1.5 block w-full rounded-md border border-border-input bg-bg px-3 md:bg-surface py-2 text-text placeholder:text-text-muted aria-invalid:border-error'

type Props = {
  name: ContactField
  label: string
  placeholder: string
  value: string
  /** The message to show under the field; without it, the field is valid. */
  error: string | undefined
  onChange: (value: string) => void
  onBlur: () => void
}

/** One field of the contact form: its label, its input or textarea, and its error. */
export function ContactFormField({
  name,
  label,
  placeholder,
  value,
  error,
  onChange,
  onBlur,
}: Props) {
  const id = `contact-${name}`
  const errorId = `${id}-error`
  const type = inputTypes[name]
  const shared = {
    id,
    name,
    value,
    placeholder,
    required: true,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
    onBlur,
  }

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {type === 'textarea' ? (
        <textarea
          {...shared}
          rows={6}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} resize-y`}
        />
      ) : (
        <input
          {...shared}
          type={type}
          autoComplete={name}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
