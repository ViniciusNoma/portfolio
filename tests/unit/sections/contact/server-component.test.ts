import { readdirSync, readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const folder = new URL('../../../../src/sections/contact/', import.meta.url)
const files = readdirSync(folder)
const read = (file: string) => readFileSync(new URL(file, folder), 'utf8')
const directive = (name: string) => new RegExp(`^\\s*['"]use ${name}['"]`)

const secrets = [
  'RESEND_API_KEY',
  'CONTACT_TO_EMAIL',
  'CONTACT_FROM_EMAIL',
  'TURNSTILE_SECRET_KEY',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'SENTRY_DSN',
]

describe('Contact section', () => {
  it('has "use client" only in the form and the copy button', () => {
    expect(
      files.filter((file) => directive('client').test(read(file))),
    ).toEqual(['contact-form.tsx', 'copy-email-button.tsx'])
  })

  it('has "use server" only in the actions file', () => {
    expect(
      files.filter((file) => directive('server').test(read(file))),
    ).toEqual(['actions.ts'])
  })

  it('reads keys and env only in server-only modules', () => {
    const users = files.filter((file) => {
      const source = read(file)
      return (
        source.includes('@/lib/env') ||
        secrets.some((name) => source.includes(name))
      )
    })
    expect(users.sort()).toEqual([
      'email.ts',
      'notify-error.ts',
      'rate-limit.ts',
      'turnstile.ts',
    ])
    for (const file of [...users, 'submit.ts']) {
      expect(read(file), file).toMatch(/^import 'server-only'$/m)
    }
  })

  it('knows Sentry in one file only', () => {
    expect(files.filter((file) => read(file).includes('@sentry/'))).toEqual([
      'notify-error.ts',
    ])
  })

  it('reaches the client only through the public Turnstile site key', () => {
    for (const file of ['contact-form.tsx', 'copy-email-button.tsx']) {
      expect(read(file)).not.toMatch(/process\.env/)
    }
    expect(read('contact.tsx')).toMatch(
      /process\.env\.NEXT_PUBLIC_TURNSTILE_SITE_KEY/,
    )
  })
})
