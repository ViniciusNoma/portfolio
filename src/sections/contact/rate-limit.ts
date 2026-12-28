import 'server-only'

import { createHmac } from 'node:crypto'

import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

import { env } from '@/lib/env'

export type RateLimitResult = 'ok' | 'ip-limit' | 'daily-cap'
export type RateLimit = (ip: string) => Promise<RateLimitResult>

type Options = {
  url?: string
  token?: string
}

/**
 * 3 messages per hour per IP (sliding window) and 50 per day site-wide, in Upstash
 * Redis. Returns `null` without the Upstash variables: the limit is off (development).
 * Errors (Upstash down or too slow) reach the caller, which sends the message anyway.
 */
export function createRateLimit({
  url = env.UPSTASH_REDIS_REST_URL,
  token = env.UPSTASH_REDIS_REST_TOKEN,
}: Options = {}): RateLimit | null {
  if (!url || !token) return null

  const redis = new Redis({ url, token, retry: { retries: 1 } })
  const common = { redis, ephemeralCache: false, timeout: 3000 } as const
  const perIp = new Ratelimit({
    ...common,
    limiter: Ratelimit.slidingWindow(3, '1 h'),
    prefix: 'contact:ip',
  })
  const siteWide = new Ratelimit({
    ...common,
    limiter: Ratelimit.fixedWindow(50, '1 d'),
    prefix: 'contact:site',
  })

  return async (ip) => {
    // The IP is stored only as a keyed hash.
    const ipKey = createHmac('sha256', token).update(ip).digest('hex')
    if (!(await isAllowed(perIp, ipKey))) return 'ip-limit'
    if (!(await isAllowed(siteWide, 'all'))) return 'daily-cap'
    return 'ok'
  }
}

/** Upstash answers a timeout as a success, which would hide that the limit is not working. */
async function isAllowed(limiter: Ratelimit, key: string): Promise<boolean> {
  const { success, reason } = await limiter.limit(key)
  if (reason === 'timeout') throw new Error('Upstash did not answer in time')
  return success
}
