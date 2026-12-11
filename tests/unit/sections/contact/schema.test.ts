import { describe, expect, it } from 'vitest'

import {
  contactFields,
  isFieldValid,
  validateContact,
} from '@/sections/contact/schema'

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'Hello, I would like to talk about a role.',
}

describe('contact schema', () => {
  it('lists the fields in form order', () => {
    expect(contactFields).toEqual(['name', 'email', 'message'])
  })

  it('accepts a valid message and trims it', () => {
    expect(
      validateContact({
        name: '  Ada Lovelace ',
        email: ' ada@example.com ',
        message: ` ${valid.message}\n`,
      }),
    ).toEqual({ success: true, data: valid })
  })

  it.each([
    ['name', 'A', false],
    ['name', '  A  ', false],
    ['name', 'Al', true],
    ['name', 'a'.repeat(100), true],
    ['name', 'a'.repeat(101), false],
    ['email', 'ada@example.com', true],
    ['email', 'ada@', false],
    ['email', 'ada example.com', false],
    ['email', `${'a'.repeat(250)}@x.io`, false],
    ['message', 'a'.repeat(9), false],
    ['message', 'a'.repeat(10), true],
    ['message', 'a'.repeat(5000), true],
    ['message', 'a'.repeat(5001), false],
  ] as const)('%s %j valid: %s', (field, value, expected) => {
    expect(isFieldValid(field, value)).toBe(expected)
  })

  it('returns the invalid fields in form order', () => {
    expect(
      validateContact({ message: 'short', name: 'A', email: 'x' }),
    ).toEqual({ success: false, invalid: ['name', 'email', 'message'] })
    expect(validateContact({ ...valid, email: 'nope' })).toEqual({
      success: false,
      invalid: ['email'],
    })
  })

  it('rejects missing and non-text values', () => {
    expect(validateContact({})).toEqual({
      success: false,
      invalid: ['name', 'email', 'message'],
    })
    expect(validateContact(null)).toMatchObject({ success: false })
    expect(validateContact({ ...valid, name: 42 })).toEqual({
      success: false,
      invalid: ['name'],
    })
  })
})
