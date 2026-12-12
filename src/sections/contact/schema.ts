import { z } from 'zod'

/**
 * The contact form schema, shared by the client (on blur and on submit) and the Server
 * Action (always again). Errors are field names: each field has one translated message
 * in `contact.form.errors`.
 */
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  message: z.string().trim().min(10).max(5000),
})

export type ContactInput = z.infer<typeof contactSchema>
export type ContactField = keyof ContactInput

/** Form order: focus goes to the first invalid field. */
export const contactFields = Object.keys(contactSchema.shape) as ContactField[]

export type ContactValidation =
  | { success: true; data: ContactInput }
  | { success: false; invalid: ContactField[] }

export function validateContact(input: unknown): ContactValidation {
  const result = contactSchema.safeParse(input)
  if (result.success) return { success: true, data: result.data }
  const invalid = new Set(result.error.issues.map((issue) => issue.path[0]))
  return {
    success: false,
    invalid: contactFields.filter((field) => invalid.has(field)),
  }
}

export function isFieldValid(field: ContactField, value: string): boolean {
  return contactSchema.shape[field].safeParse(value).success
}
