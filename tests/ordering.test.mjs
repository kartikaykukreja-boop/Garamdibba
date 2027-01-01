// Pure-logic tests: pricing, basket fees, redirects, signatures. Run: node --test tests/
import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { MAX_LINES, linesForItems, planChoices, quoteBasket } from '../src/lib/basket.js'
import { quoteOrder } from '../src/lib/catalog.js'
import { safeNextPath } from '../src/lib/safeRedirect.js'

const monday = '2027-01-04'
const dabbaWeek = { menu: 'north_indian', planId: '1-week', quantity: 1, meal: 'lunch', startDate: monday, slot: '13:00' }
const bowlDay = { menu: 'protein_bowl', planId: 'bowl-1-day', quantity: 1, meal: 'lunch', startDate: monday, slot: '13:00' }

test('plan price comes from the catalogue, not the browser', () => {
  const q = quoteOrder({ ...dabbaWeek, price: 1, total: 1 })
  assert.equal(q.mealsTotal, 870)
  assert.equal(q.schedule.length, 6)
})

test('checkout plans follow the available dates from the start date even with old weekday selections', () => {
  const startDate = '2027-01-08'
  const closed = ['2027-01-11']
  const lines = [
    { ...dabbaWeek, startDate, planId: '3-day', weekdays: [5] },
    { ...bowlDay, startDate, planId: 'bowl-1-week', weekdays: [5] },
  ]
  const basket = quoteBasket({ lines, closed })
  assert.equal(basket.problem, null)
  assert.deepEqual(basket.lines[0].quote.schedule.map(({ date }) => date), [startDate, '2027-01-09', '2027-01-12'])
  assert.deepEqual(basket.lines[1].quote.schedule.map(({ date }) => date), [
    startDate, '2027-01-09', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15',
  ])
})

test('a daily Dabba order buys multiples of the selected day’s dish only', () => {
  const lines = linesForItems({
    items: [{ menu: 'north_indian', quantity: 5 }],
    term: '1-day',
    meal: 'lunch',
    startDate: '2026-12-30',
  })
  const basket = quoteBasket({ lines })
  assert.equal(basket.meals, 5)
  assert.equal(basket.mealsTotal, 925)
  assert.deepEqual(basket.lines[0].quote.schedule, [{ date: '2026-12-30', item: 'Everyday Dabba: Rajma' }])
})

test('the weekly dinner checkout uses six dinner dishes and the published dinner price', () => {
  const lines = linesForItems({
    items: [{ menu: 'north_indian', quantity: 1 }, { menu: 'protein_bowl', bowlSlug: 'tex-mex', quantity: 2 }],
    term: '1-week',
    meal: 'dinner',
    startDate: '2026-12-28',
  })
  assert.deepEqual(lines.map(({ planId }) => planId), ['dinner-1-week', 'bowl-1-week'])
  const basket = quoteBasket({ lines })
  assert.equal(basket.mealsTotal, 930 + 2 * 870)
  assert.equal(basket.lines[0].quote.schedule.length, 6)
  assert.match(basket.lines[0].quote.schedule[0].item, /Dal Palak.*Aloo Gobi/)
  assert.ok(basket.lines[1].quote.schedule.every(({ item }) => item === 'Tex-Mex Bowl'))
})

test('savings compare with the same menu’s single price and are never negative', () => {
  assert.equal(quoteOrder({ ...dabbaWeek, planId: '1-day' }).savings, 0)
  assert.equal(quoteOrder(dabbaWeek).savings, 185 * 6 - 870)
  assert.equal(quoteOrder(bowlDay).savings, 0)
})

test('unknown plans, zero or negative quantities are rejected', () => {
  assert.equal(quoteOrder({ ...dabbaWeek, planId: 'free-plan' }), null)
  assert.equal(quoteOrder({ ...dabbaWeek, quantity: 0 }), null)
  assert.equal(quoteOrder({ ...dabbaWeek, quantity: -3 }), null)
  assert.equal(quoteOrder({ ...dabbaWeek, quantity: 21 }), null)
})

test('basket: Dabba + Protein Bowl together, one payment', () => {
  const b = quoteBasket({ lines: [dabbaWeek, bowlDay], roadKm: 1.5 })
  assert.equal(b.problem, null)
  assert.equal(b.mealsTotal, 870 + 180)
  assert.equal(b.deliveryFee, 0)
  assert.equal(b.total, 1050)
})

test('basket: one fee per trip, and the weekly plan makes shared trips free', () => {
  const single = quoteBasket({ lines: [bowlDay, { ...bowlDay, menu: 'north_indian', planId: '1-day' }], roadKm: 3.5 })
  assert.equal(single.deliveryFee, 10) // two meals, same drop → one ₹10 fee
  const withPlan = quoteBasket({ lines: [dabbaWeek, bowlDay], roadKm: 4.5 })
  assert.equal(withPlan.deliveryFee, 0) // drop shared with a weekly plan is free
  const separateSlot = quoteBasket({ lines: [dabbaWeek, { ...bowlDay, slot: '13:30' }], roadKm: 4.5 })
  assert.equal(separateSlot.deliveryFee, 20) // the bowl travels alone
})

test('add-on prices come from the catalogue; unknown or sold-out items are dropped', () => {
  const catalog = [
    { id: 'diet-coke', name: 'Diet Coke', kind: 'drink', price: 40, stock: 5, active: true, menus: ['north_indian', 'protein_bowl'] },
    { id: 'kitkat', name: 'KitKat', kind: 'sweet', price: 20, stock: 0, active: true, menus: ['north_indian', 'protein_bowl'] },
  ]
  const b = quoteBasket({
    lines: [bowlDay],
    extras: [{ id: 'diet-coke', qty: 2, price: 1 }, { id: 'kitkat', qty: 1 }, { id: 'gold-bar', qty: 1 }, { id: 'diet-coke', qty: -5 }],
    extrasCatalog: catalog,
  })
  assert.equal(b.extrasTotal, 80)
  assert.equal(b.extras.length, 1)
})

test('basket size is capped', () => {
  assert.equal(quoteBasket({ lines: Array(MAX_LINES + 1).fill(bowlDay) }), null)
  assert.equal(quoteBasket({ lines: [] }), null)
})

const group = [
  { menu: 'north_indian', bowlSlug: '', quantity: 2 },
  { menu: 'protein_bowl', bowlSlug: 'pesto-paneer', quantity: 2 },
  { menu: 'protein_bowl', bowlSlug: 'pindi-chole', quantity: 1 },
]
const when = { meal: 'lunch', startDate: monday, slot: '13:00', weekdays: [1, 2, 3, 4, 5, 6] }

test('one person can order different meals for five people, one delivery fee', () => {
  const b = quoteBasket({ lines: linesForItems({ items: group, ...when }), roadKm: 3.5 })
  assert.equal(b.problem, null)
  assert.equal(b.meals, 5)
  assert.equal(b.mealsTotal, 2 * 185 + 3 * 180)
  assert.equal(b.deliveryFee, 10)
})

test('the same basket can become a plan, except items marked once', () => {
  const weekly = planChoices(group).find((c) => c.term === '1-week')
  const b = quoteBasket({ lines: linesForItems({ items: group, term: '1-week', ...when }), roadKm: 1 })
  assert.equal(b.mealsTotal, weekly.total)
  assert.equal(b.savings, weekly.savings)
  assert.equal(b.meals, 30)
  const mixed = linesForItems({ items: [group[0], { ...group[1], once: true }], term: '4-week', ...when })
  assert.deepEqual(mixed.map((l) => l.planId), ['4-week', 'bowl-1-day'])
})

test('only plan lengths that every meal offers are shown', () => {
  assert.ok(!planChoices(group).some((c) => c.term === '4-week')) // bowls stop at 2 weeks
  assert.ok(planChoices([group[0]]).some((c) => c.term === '4-week'))
  assert.deepEqual(planChoices([{ ...group[0], once: true }]), [])
})

test('very large orders are sent to WhatsApp', () => {
  const lines = Array(5).fill({ ...bowlDay, quantity: 20 })
  assert.match(quoteBasket({ lines }).problem, /WhatsApp/)
})

test('the ₹10 payment test item costs exactly ₹10 and its price never buys food', () => {
  const testItem = { menu: 'protein_bowl', bowlSlug: 'payment-test', quantity: 1 }
  const alone = quoteBasket({ lines: linesForItems({ items: [testItem], term: '1-week', ...when }), roadKm: 4.5 })
  assert.equal(alone.total, 10)
  assert.equal(alone.problem, null)
  assert.deepEqual(planChoices([testItem]), [])
  const mixed = quoteBasket({ lines: linesForItems({ items: [testItem, ...group], ...when }), roadKm: 3.5 })
  assert.equal(mixed.total, 930) // the normal ₹920 basket, delivery fee included
  for (const bad of [
    { ...bowlDay, planId: 'payment-test', bowlSlug: 'pesto-paneer' },
    { ...bowlDay, planId: 'payment-test' },
    { ...bowlDay, menu: 'north_indian', planId: 'payment-test', bowlSlug: 'payment-test' },
    { ...bowlDay, bowlSlug: 'payment-test' },
  ]) assert.equal(quoteBasket({ lines: [bad] }), null)
})

test('allergies: an unsafe bowl is blocked', () => {
  const b = quoteBasket({ lines: [{ ...bowlDay, bowlSlug: 'pesto-paneer' }], allergies: ['tree_nuts'] })
  assert.match(b.problem, /allergic/)
})

test('open redirects are blocked', () => {
  const backslash = String.fromCharCode(92)
  const attacks = ['//evil.com', `/${backslash}evil.com`, `/${backslash}${backslash}evil.com`, 'https://evil.com', 'javascript:alert(1)', '/ok\nSet-Cookie:x', '', null, '///evil.com/']
  for (const bad of attacks) {
    const out = safeNextPath(bad, '/order')
    // The result must stay on our site: a single-slash path, never //host or /\host.
    assert.ok(out.startsWith('/') && !out.startsWith('//') && !out.includes(backslash), `${bad} → ${out}`)
    assert.equal(new URL(out, 'https://garamdibba.com').origin, 'https://garamdibba.com')
  }
  assert.equal(safeNextPath(`/${backslash}evil.com`, '/order'), '/order')
  assert.equal(safeNextPath('/orders/abc?placed=1', '/order'), '/orders/abc?placed=1')
})

test('Razorpay signatures: forged or modified signatures fail', async () => {
  process.env.RAZORPAY_KEY_SECRET = 'test_secret'
  process.env.RAZORPAY_WEBHOOK_SECRET = 'hook_secret'
  const { verifyPaymentSignature, verifyWebhookSignature } = await import('../src/lib/razorpay.js?fresh')
  const good = crypto.createHmac('sha256', 'test_secret').update('order_A|pay_B').digest('hex')
  assert.equal(verifyPaymentSignature({ orderId: 'order_A', paymentId: 'pay_B', signature: good }), true)
  assert.equal(verifyPaymentSignature({ orderId: 'order_X', paymentId: 'pay_B', signature: good }), false) // reused for another order
  assert.equal(verifyPaymentSignature({ orderId: 'order_A', paymentId: 'pay_B', signature: good.replace(/.$/, '0') }), false)
  assert.equal(verifyPaymentSignature({ orderId: 'order_A', paymentId: 'pay_B', signature: '' }), false)
  const body = '{"event":"payment.captured"}'
  const hook = crypto.createHmac('sha256', 'hook_secret').update(body).digest('hex')
  assert.equal(verifyWebhookSignature(body, hook), true)
  assert.equal(verifyWebhookSignature(body.replace('captured', 'failed'), hook), false)
  assert.equal(verifyWebhookSignature(body, null), false)
})

test('repeating an add-on line cannot beat the stock limit (review finding 6)', () => {
  const catalog = [{ id: 'sprite', name: 'Sprite', kind: 'drink', price: 40, stock: 12, active: true, menus: ['north_indian', 'protein_bowl'] }]
  const b = quoteBasket({ lines: [bowlDay], extras: [{ id: 'sprite', qty: 10 }, { id: 'sprite', qty: 10 }], extrasCatalog: catalog })
  assert.equal(b.extras.length, 0) // 20 > 12 in stock: rejected, not sold twice
  const ok = quoteBasket({ lines: [bowlDay], extras: [{ id: 'sprite', qty: 5 }, { id: 'sprite', qty: 5 }], extrasCatalog: catalog })
  assert.equal(ok.extrasTotal, 400)
})
