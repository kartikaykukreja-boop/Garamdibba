// Admin Orders list helpers. Run: node --test tests/
import test from 'node:test'
import assert from 'node:assert/strict'
import { timeAgo } from '../src/lib/dates.js'
import { paymentStatus } from '../src/lib/status.js'

test('timeAgo gives short relative times', () => {
  const now = Date.parse('2026-12-17T12:00:00Z')
  const ago = (ms) => timeAgo(new Date(now - ms).toISOString(), now)
  assert.equal(ago(20_000), 'just now')
  assert.equal(ago(12 * 60_000), '12 min ago')
  assert.equal(ago(3 * 3_600_000), '3 h ago')
  assert.equal(ago(30 * 3_600_000), 'yesterday')
  assert.equal(ago(5 * 86_400_000), '5 days ago')
  assert.equal(ago(21 * 86_400_000), '3 wk ago')
  assert.equal(timeAgo('not a date', now), '')
})

test('paymentStatus labels each case', () => {
  assert.equal(paymentStatus({ status: 'pending_payment', payment_method: 'online' }).label, 'Not paid')
  assert.equal(paymentStatus({ status: 'confirmed', payment_method: 'online' }).label, 'Paid')
  assert.equal(paymentStatus({ status: 'cancelled', payment_method: 'online', refund_due: '420.00' }).label, 'Refund due')
  assert.equal(paymentStatus({ status: 'cancelled', payment_method: 'online', refund_due: null }).label, 'Paid')
  assert.equal(paymentStatus({ status: 'confirmed', payment_method: 'company' }).label, 'Paid · company')
  assert.equal(paymentStatus({ status: 'cancelled', payment_method: 'company' }).label, 'Refunded to budget')
})
