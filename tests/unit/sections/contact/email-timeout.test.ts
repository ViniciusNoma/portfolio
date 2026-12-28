import { afterEach, expect, it, vi } from 'vitest'

import { sendContactEmail } from '@/sections/contact/email'

afterEach(() => vi.unstubAllGlobals())

// Uses the real Resend SDK (`email.test.ts` mocks it) to prove that it obeys the signal.
it('gives up, without a retry, when Resend never answers', async () => {
  const stalled = vi.fn<typeof fetch>(
    (_url, init) =>
      new Promise((_resolve, reject) => {
        const signal = init!.signal!
        signal.addEventListener('abort', () => reject(signal.reason))
      }),
  )
  vi.stubGlobal('fetch', stalled)
  await expect(
    sendContactEmail(
      { name: 'Ada', email: 'ada@example.com', message: 'Hello from a test.' },
      { apiKey: 're_test', to: 'owner@example.com', timeoutMs: 20 },
    ),
  ).rejects.toThrow(/Resend/)
  expect(stalled).toHaveBeenCalledTimes(1)
})
