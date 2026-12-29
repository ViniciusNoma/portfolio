import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const send = vi.fn()
const constructed: unknown[][] = []
vi.mock('resend', () => ({
  Resend: class {
    emails = { send }
    constructor(...args: unknown[]) {
      constructed.push(args)
    }
  },
}))

const { defaultFrom, sendContactEmail } =
  await import('@/sections/contact/email')

const input = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'Hello, I would like to talk about a role.',
}
const config = { apiKey: 're_test', to: 'owner@example.com' }

beforeEach(() => {
  send.mockReset()
  constructed.length = 0
})
afterEach(() => vi.restoreAllMocks())

describe('sendContactEmail', () => {
  it('e-mails the owner with the visitor as reply-to', async () => {
    send.mockResolvedValue({ data: { id: '1' }, error: null })
    await sendContactEmail(input, config)
    expect(send).toHaveBeenCalledWith(
      {
        from: defaultFrom,
        to: 'owner@example.com',
        replyTo: 'ada@example.com',
        subject: '[Site] Ada Lovelace',
        text: expect.stringContaining(input.message),
      },
      { signal: expect.any(AbortSignal) },
    )
    expect(constructed[0]).toEqual(['re_test', undefined])
  })

  it('uses the configured sender and API base URL', async () => {
    send.mockResolvedValue({ data: { id: '1' }, error: null })
    await sendContactEmail(input, {
      ...config,
      from: 'Site <site@example.dev>',
      baseUrl: 'http://localhost:3102/resend',
    })
    expect(send.mock.calls[0]![0].from).toBe('Site <site@example.dev>')
    expect(constructed[0]).toEqual([
      're_test',
      { baseUrl: 'http://localhost:3102/resend' },
    ])
  })

  it('throws when Resend answers with an error', async () => {
    send.mockResolvedValue({
      data: null,
      error: { name: 'validation_error', message: 'bad from' },
    })
    await expect(sendContactEmail(input, config)).rejects.toThrow(/bad from/)
  })

  it('waits 10 seconds for Resend', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    send.mockResolvedValue({ data: { id: '1' }, error: null })
    await sendContactEmail(input, config)
    expect(timeout).toHaveBeenCalledWith(10_000)
  })

  it('throws without the API key or the recipient', async () => {
    await expect(
      sendContactEmail(input, { ...config, apiKey: undefined }),
    ).rejects.toThrow(/RESEND_API_KEY/)
    await expect(
      sendContactEmail(input, { ...config, to: undefined }),
    ).rejects.toThrow(/CONTACT_TO_EMAIL/)
    expect(send).not.toHaveBeenCalled()
  })

  it('refuses a @resend.dev recipient, which nobody reads', async () => {
    for (const to of ['delivered@resend.dev', 'Onboarding@Resend.dev']) {
      await expect(sendContactEmail(input, { ...config, to })).rejects.toThrow(
        /CONTACT_TO_EMAIL/,
      )
    }
    expect(send).not.toHaveBeenCalled()
  })

  it('still accepts onboarding@resend.dev as the sender', async () => {
    send.mockResolvedValue({ data: { id: '1' }, error: null })
    await sendContactEmail(input, { ...config, from: 'onboarding@resend.dev' })
    expect(send.mock.calls[0]![0].from).toBe('onboarding@resend.dev')
  })
})
