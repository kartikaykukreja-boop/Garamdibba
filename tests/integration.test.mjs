// Ordering, payment and webhook code running together against a fake Supabase and a fake
// Razorpay. Nothing leaves this computer. Run: node --test tests/
import test, { after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { registerHooks } from 'node:module'
import { sessionCookie, startFakeBackend } from './support/fakeBackend.mjs'

const USER = { id: '11111111-1111-4111-8111-111111111111', email: 'test@example.com', email_confirmed_at: '2026-01-01T00:00:00Z' }
const HOME = { lat: 30.37, lng: 78.09 }
const backend = await startFakeBackend({ user: USER })
Object.assign(process.env, {
  NEXT_PUBLIC_SUPABASE_URL: backend.url,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'public',
  SUPABASE_SECRET_KEY: 'secret',
  RAZORPAY_KEY_ID: 'rzp_test_x',
  RAZORPAY_KEY_SECRET: 'key-secret',
  RAZORPAY_WEBHOOK_SECRET: 'hook-secret',
  UPSTASH_REDIS_REST_URL: 'https://redis.fake',
  UPSTASH_REDIS_REST_TOKEN: 'token',
  ADMIN_EMAILS: '',
})
after(() => backend.close())

// Next.js request functions, outside Next.js.
globalThis.testCookies = [sessionCookie(USER)]
const stub = (code) => `data:text/javascript,${encodeURIComponent(code)}`
const STUBS = {
  'next/headers': stub('export const cookies = async () => ({ getAll: () => globalThis.testCookies, set() {} }); export const headers = async () => new Headers({ "x-real-ip": "127.0.0.1" })'),
  'next/server': stub('export const connection = async () => {}; export const after = () => { throw new Error("outside a request") }'),
  'next/navigation': stub('export const redirect = (to) => { throw new Error("redirect " + to) }'),
}
registerHooks({ resolve: (id, context, next) => (STUBS[id] ? { url: STUBS[id], shortCircuit: true } : next(id, context)) })

// Razorpay and Redis.
const razorpay = { orders: [], payments: {}, down: false }
const redis = { store: new Map(), down: false }
const realFetch = globalThis.fetch
const json = (data, status = 200) => new Response(JSON.stringify(data), { status })
globalThis.fetch = async (url, init) => {
  const { host, pathname } = new URL(url)
  if (host === 'api.razorpay.com') {
    if (razorpay.down) return json({}, 503)
    if (pathname === '/v1/orders') {
      const order = { id: `order_${razorpay.orders.length + 1}`, ...JSON.parse(init.body) }
      razorpay.orders.push(order)
      return json(order)
    }
    const payment = razorpay.payments[pathname.split('/')[3]]
    if (payment && pathname.endsWith('/capture')) payment.status = 'captured'
    return payment ? json(payment) : json({}, 404)
  }
  if (host === 'redis.fake') {
    if (redis.down) throw new TypeError('connection refused')
    const [command, key, value] = JSON.parse(init.body)
    if (command === 'SET') redis.store.set(key, value)
    if (command === 'DEL') redis.store.delete(key)
    return json({ result: command === 'GET' ? redis.store.get(key) ?? null : 'OK' })
  }
  return realFetch(url, init)
}

const quiet = () => {}
Object.assign(console, { info: quiet, warn: quiet, error: quiet })

const { createOrder } = await import('../src/app/order/actions.js')
const { confirmPayment } = await import('../src/lib/actions/payment.js')
const { POST: webhook } = await import('../src/app/api/razorpay/webhook/route.js')
const { callService, resetCircuits, ServiceUnavailable } = await import('../src/lib/resilience.js')
const { cached } = await import('../src/lib/cache.js')
const { addDays, isOpenDay, todayIST } = await import('../src/lib/dates.js')

let day = addDays(todayIST(), 3)
while (!isOpenDay(day, [])) day = addDays(day, 1)
const bowl = { menu: 'protein_bowl', planId: 'bowl-1-day', quantity: 1, meal: 'lunch', startDate: day, weekdays: [1, 2, 3, 4, 5, 6], slot: '13:00', bowlSlug: 'pindi-chole' }
const basket = (extra = {}) => ({ lines: [bowl], extras: [], ...HOME, name: 'Asha Test', phone: '9876543210', addressLine: '12 Test Road, Dehradun', handoff: 'door', payWith: 'online', ...extra })
const newKey = () => crypto.randomUUID()

beforeEach(() => {
  const company = { id: 'c1', name: 'Test Co', active: true, wallet_balance: 5000 }
  Object.assign(backend.db, {
    orders: [],
    deliveries: [],
    security_events: [],
    companies: [company],
    profiles: [{ id: USER.id, email: USER.email, role: 'customer', company_id: 'c1', company, ...HOME, road_km: 1.2 }],
  })
  Object.assign(razorpay, { orders: [], payments: {}, down: false })
  redis.down = false
  redis.store.clear()
  resetCircuits()
})

test('paying again for the same checkout reopens it instead of ordering twice', async () => {
  const key = newKey()
  const first = await createOrder(basket(), key)
  const second = await createOrder(basket(), key)
  assert.ok(first.checkout, first.error)
  assert.deepEqual(second, first)
  assert.equal(backend.db.orders.length, 1)
  assert.equal(razorpay.orders.length, 1)
})

test('two copies of a request at the same moment create one order', async () => {
  const key = newKey()
  await Promise.all([createOrder(basket(), key), createOrder(basket(), key), createOrder(basket(), key)])
  assert.equal(backend.db.orders.length, 1)
  assert.equal(razorpay.orders.length, 1)
})

test('a company budget is charged once for a double tap', async () => {
  const key = newKey()
  const input = basket({ payWith: 'company' })
  await Promise.all([createOrder(input, key), createOrder(input, key)])
  const again = await createOrder(input, key)
  assert.equal(again.done, true)
  assert.equal(backend.db.orders.length, 1)
  assert.equal(backend.db.companies[0].wallet_balance, 5000 - backend.db.orders[0].total)
})

test('a changed basket or a new checkout is a new order; a missing key is refused', async () => {
  const key = newKey()
  await createOrder(basket(), key)
  await createOrder(basket({ lines: [{ ...bowl, quantity: 2 }] }), key)
  await createOrder(basket(), newKey())
  assert.equal(backend.db.orders.length, 3)
  assert.ok((await createOrder(basket())).error)
  assert.equal(backend.db.orders.length, 3)
})

test('when Razorpay is down nothing is left behind, and the same checkout works later', async () => {
  const key = newKey()
  razorpay.down = true
  assert.match((await createOrder(basket(), key)).error, /unavailable/)
  assert.equal(backend.db.orders.length, 0)
  razorpay.down = false
  assert.ok((await createOrder(basket(), key)).checkout)
})

const hook = (payment, secret = 'hook-secret') => {
  const body = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payment } } })
  const signature = crypto.createHmac('sha256', secret).update(body).digest('hex')
  return webhook(new Request('http://localhost/api/razorpay/webhook', { method: 'POST', body, headers: { 'x-razorpay-signature': signature } }))
}

test('order → payment → browser and webhook both report it → confirmed once', async () => {
  const { checkout } = await createOrder(basket(), newKey())
  const payment = { id: 'pay_ABC123456', order_id: checkout.orderId, amount: checkout.amount, currency: 'INR', status: 'captured' }
  razorpay.payments[payment.id] = payment
  const signature = crypto.createHmac('sha256', 'key-secret').update(`${checkout.orderId}|${payment.id}`).digest('hex')
  const fromBrowser = await confirmPayment({ razorpay_order_id: checkout.orderId, razorpay_payment_id: payment.id, razorpay_signature: signature })
  assert.equal(fromBrowser.ok, true, fromBrowser.error)
  assert.equal(backend.db.orders[0].status, 'confirmed')
  assert.equal((await (await hook(payment)).json()).result, 'duplicate')
})

test('webhook refuses a forged signature and a wrong amount', async () => {
  const { checkout } = await createOrder(basket(), newKey())
  const payment = { id: 'pay_ABC123457', order_id: checkout.orderId, amount: 100, currency: 'INR', status: 'captured' }
  assert.equal((await hook({ ...payment, amount: checkout.amount }, 'wrong')).status, 400)
  assert.equal((await (await hook(payment)).json()).result, 'rejected')
  assert.equal(backend.db.orders[0].status, 'pending_payment')
})

test('webhook asks Razorpay to retry when Razorpay can’t be reached to capture', async () => {
  const { checkout } = await createOrder(basket(), newKey())
  const payment = { id: 'pay_ABC123458', order_id: checkout.orderId, amount: checkout.amount, currency: 'INR', status: 'authorized' }
  razorpay.payments[payment.id] = { ...payment }
  razorpay.down = true
  assert.equal((await hook(payment)).status, 500)
  razorpay.down = false
  assert.equal((await hook(payment)).status, 200)
  assert.equal(backend.db.orders[0].status, 'confirmed')
})

test('circuit breaker stops calling a failing service, without affecting others', async () => {
  razorpay.down = true
  for (let i = 0; i < 5; i += 1) assert.equal((await callService('razorpay', 'https://api.razorpay.com/v1/orders')).status, 503)
  await assert.rejects(callService('razorpay', 'https://api.razorpay.com/v1/orders'), ServiceUnavailable)
  assert.equal((await callService('redis', 'https://redis.fake', { body: '["GET","x"]' })).status, 200)
})

test('cache: second read is a hit, failures are never stored, and Redis being down is harmless', async () => {
  let reads = 0
  const load = async () => ++reads
  assert.equal(await cached('a', 60, load), 1)
  assert.equal(await cached('a', 60, load), 1)
  await cached('b', 60, async () => null)
  assert.equal(redis.store.size, 1)
  redis.down = true
  assert.equal(await cached('a', 60, load), 2)
})
