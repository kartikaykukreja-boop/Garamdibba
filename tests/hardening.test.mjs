// Search input, logs, paging and checkout ids. Run: node --test tests/
import test from 'node:test'
import assert from 'node:assert/strict'
import { searchTerm } from '../src/lib/validate.js'
import { log } from '../src/lib/log.js'
import { pageRange, pageRows } from '../src/lib/paging.js'
import { checkoutIds, checkoutState } from '../src/lib/idempotency.js'

test('admin search can’t add conditions to the database filter', () => {
  assert.equal(searchTerm('a%,role.eq.admin),or(id.not.is.null'), 'arole.eq.adminorid.not.is.null')
  assert.equal(searchTerm(`x' OR 1=1; DROP TABLE orders;--`), 'x OR 11 DROP TABLE orders--')
  assert.equal(searchTerm('"\\*'), '')
  assert.equal(searchTerm(' asha+food@example.com '), 'asha+food@example.com')
  assert.equal(searchTerm('आशा'), 'आशा')
  assert.equal(searchTerm(['a', 'b']), 'ab')
  assert.equal(searchTerm(undefined), '')
})

test('logs are one JSON line and hide customer details', (t) => {
  const written = t.mock.method(console, 'error', () => {})
  log.error('test_event', { phone: '9876543210', order: { customer_name: 'Asha', lat: 30.3, id: 'o1' }, error: new Error('boom') })
  const line = written.mock.calls[0].arguments[0]
  const entry = JSON.parse(line)
  assert.equal(entry.event, 'test_event')
  assert.equal(entry.order.id, 'o1')
  assert.equal(entry.error.message, 'boom')
  assert.doesNotMatch(line, /9876543210|Asha|30\.3/)
})

test('paging handles odd page numbers and knows when there is more', () => {
  assert.deepEqual(pageRange('3', 10), { page: 3, from: 20, to: 30 })
  for (const bad of [undefined, '0', '-4', 'x', ['a']]) assert.equal(pageRange(bad, 10).page, 1)
  assert.deepEqual(pageRows([1, 2, 3], 2), { rows: [1, 2], hasMore: true })
  assert.deepEqual(pageRows(null, 2), { rows: [], hasMore: false })
})

test('checkout ids are stable, valid and private to one customer', () => {
  const args = { userId: 'u1', key: 'k', request: { lines: [1] }, count: 2 }
  const ids = checkoutIds(args)
  assert.deepEqual(checkoutIds(args), ids)
  assert.notEqual(ids[0], ids[1])
  assert.match(ids[0], /^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.notEqual(checkoutIds({ ...args, userId: 'u2' })[0], ids[0])
})

test('an old unpaid checkout is not reopened', () => {
  const now = Date.now()
  const order = (minutes, extra) => ({ status: 'pending_payment', created_at: new Date(now - minutes * 60000).toISOString(), ...extra })
  assert.equal(checkoutState([], now), 'new')
  assert.equal(checkoutState([order(5, { razorpay_order_id: 'o' })], now), 'pay')
  assert.equal(checkoutState([order(31, { razorpay_order_id: 'o' })], now), 'expired')
  assert.equal(checkoutState([order(0)], now), 'busy')
  assert.equal(checkoutState([order(9, { status: 'confirmed' })], now), 'done')
  assert.equal(checkoutState([order(9, { status: 'cancelled' })], now), 'expired')
})
