// Makes "Pay" safe to send twice (double tap, lost connection, browser retry). Server-only.
//
// The browser sends one random key per checkout. Order ids are worked out from the customer,
// that key and the basket, so the same checkout always gets the same ids, and the database's
// primary key refuses a second copy even when two requests arrive at the same moment.
import crypto from 'node:crypto'

const KEY = /^[A-Za-z0-9-]{16,64}$/

// A checkout older than this isn't reused: its Razorpay order is about to expire (lib/payments.js).
export const REUSE_MINUTES = 30

export const validKey = (key) => typeof key === 'string' && KEY.test(key)

function uuidFrom(text) {
  const b = crypto.createHash('sha256').update(text).digest().subarray(0, 16)
  b[6] = (b[6] & 0x0f) | 0x80 // version 8: custom
  b[8] = (b[8] & 0x3f) | 0x80
  const hex = b.toString('hex')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}

/** Ids for each order in a checkout. A changed basket gives different ids, so it's a new checkout. */
export function checkoutIds({ userId, key, request, count }) {
  const seed = `${userId}|${key}|${JSON.stringify(request)}`
  return Array.from({ length: count }, (_, i) => uuidFrom(`${seed}|${i}`))
}

/**
 * What to do about orders that already exist for this checkout:
 * 'new' (none yet) · 'done' (placed or paid) · 'pay' (waiting for payment, reopen it)
 * 'busy' (the first request is still working) · 'expired' (start again with a new key)
 */
export function checkoutState(orders, now = Date.now()) {
  if (!orders?.length) return 'new'
  if (orders.every((o) => ['confirmed', 'completed'].includes(o.status))) return 'done'
  if (orders.some((o) => o.status !== 'pending_payment')) return orders.some((o) => o.status === 'cancelled') ? 'expired' : 'busy'
  const minutes = (now - Date.parse(orders[0].created_at)) / 60000
  if (orders.every((o) => o.razorpay_order_id)) return minutes < REUSE_MINUTES ? 'pay' : 'expired'
  return minutes < 1 ? 'busy' : 'expired'
}
