/**
 * A dictionary text with an `{email}` slot, rendered with the address as a `mailto:`
 * link. Used by the server section and by the client form.
 */
export function EmailMessage({ text, email }: { text: string; email: string }) {
  const [before, after = ''] = text.split('{email}')
  return (
    <>
      {before}
      <a
        href={`mailto:${email}`}
        className="font-medium break-all text-accent underline underline-offset-4"
      >
        {email}
      </a>
      {after}
    </>
  )
}
