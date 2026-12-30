// Shared Redis cache (Upstash, over HTTPS so it works from serverless functions). Server-only.
// Optional: without UPSTASH_REDIS_REST_URL / _TOKEN, or if Redis is down, every read goes to
// the source, so the site is slower but still right.
//
// Only cache things that are the same for everyone. Never cache profiles, orders or sessions,
// and never price or accept an order from cached data (see createOrder).
import { callService } from './resilience.js'
import { log } from './log.js'

const config = () => ({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
})
const PREFIX = `gd:${process.env.VERCEL_ENV || 'local'}:` // preview and production never share entries

async function redis(...command) {
  const { url, token } = config()
  if (!url || !token) return undefined
  try {
    const { ok, status, data } = await callService(
      'redis',
      url,
      { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(command) },
      { timeoutMs: 600 },
    )
    if (ok) return data?.result
    log.warn('cache_error', { status })
  } catch {
    // Already logged by callService.
  }
  return undefined
}

/** Returns the cached value, or runs load() and stores the result. Errors from load() are not cached. */
export async function cached(key, ttlSeconds, load) {
  const hit = await redis('GET', PREFIX + key)
  if (typeof hit === 'string') {
    try {
      return JSON.parse(hit)
    } catch {
      // Damaged entry: replace it below.
    }
  }
  const value = await load()
  if (value != null) await redis('SET', PREFIX + key, JSON.stringify(value), 'EX', String(ttlSeconds))
  return value
}

export async function forget(...keys) {
  await redis('DEL', ...keys.map((key) => PREFIX + key))
}
