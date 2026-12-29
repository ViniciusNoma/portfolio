import { beforeEach, describe, expect, it, vi } from 'vitest'

type Limiter = { prefix: string; limiter: string }
const limiters: Limiter[] = []
const results: Record<string, boolean[]> = {}
const limitCalls: [string, string][] = []
const timedOut = new Set<string>()

vi.mock('@upstash/redis', () => ({ Redis: class {} }))
vi.mock('@upstash/ratelimit', () => ({
  Ratelimit: class {
    static slidingWindow = (tokens: number, window: string) =>
      `sliding ${tokens}/${window}`
    static fixedWindow = (tokens: number, window: string) =>
      `fixed ${tokens}/${window}`
    prefix: string
    constructor(options: Limiter) {
      this.prefix = options.prefix
      limiters.push({ prefix: options.prefix, limiter: options.limiter })
    }
    async limit(identifier: string) {
      limitCalls.push([this.prefix, identifier])
      if (timedOut.has(this.prefix)) return { success: true, reason: 'timeout' }
      return { success: results[this.prefix]?.shift() ?? true }
    }
  },
}))

const { createRateLimit } = await import('@/sections/contact/rate-limit')
const config = { url: 'https://upstash.test', token: 'token' }

beforeEach(() => {
  limiters.length = 0
  limitCalls.length = 0
  timedOut.clear()
  for (const key of Object.keys(results)) delete results[key]
})

describe('createRateLimit', () => {
  it('is off without the Upstash variables', () => {
    expect(createRateLimit({ url: undefined, token: 'x' })).toBeNull()
    expect(
      createRateLimit({ url: 'https://upstash.test', token: undefined }),
    ).toBeNull()
  })

  it('limits 3 per hour per IP and 50 per day site-wide', () => {
    createRateLimit(config)
    expect(limiters).toEqual([
      { prefix: 'contact:ip', limiter: 'sliding 3/1 h' },
      { prefix: 'contact:site', limiter: 'fixed 50/1 d' },
    ])
  })

  it('keys the IP by a hash, never the raw address', async () => {
    const limit = createRateLimit(config)!
    expect(await limit('203.0.113.7')).toBe('ok')
    const [prefix, key] = limitCalls[0]!
    const site = limitCalls[1]
    expect(prefix).toBe('contact:ip')
    expect(key).toMatch(/^[0-9a-f]{64}$/)
    expect(key).not.toContain('203.0.113.7')
    expect(site).toEqual(['contact:site', 'all'])
  })

  it('reports the IP limit without counting the message site-wide', async () => {
    results['contact:ip'] = [false]
    expect(await createRateLimit(config)!('203.0.113.7')).toBe('ip-limit')
    expect(limitCalls.map(([prefix]) => prefix)).toEqual(['contact:ip'])
  })

  it('reports the daily cap', async () => {
    results['contact:site'] = [false]
    expect(await createRateLimit(config)!('203.0.113.7')).toBe('daily-cap')
  })

  it('throws when Upstash times out, which it answers as a success', async () => {
    for (const prefix of ['contact:ip', 'contact:site']) {
      timedOut.clear()
      timedOut.add(prefix)
      await expect(createRateLimit(config)!('203.0.113.7')).rejects.toThrow(
        /in time/,
      )
    }
  })
})
