// A basket: several meals (e.g. an Everyday Dabba plan AND a Protein Bowl) paid together.
// Shared by the browser and the server; the server always recalculates it.
import { MENUS, MENU_ORDER, TEST_ITEM, findPlan, isTestItem, plansForMeal, priceExtras, quoteOrder } from './catalog.js'
import { FREE_DELIVERY_MIN_MEALS, FREE_DELIVERY_ORDER_VALUE, deliveryFeeFor } from './rules.js'

// Every dish on the menu can be in one basket: the Everyday Dabba, the 7 bowls and the bowl of the day.
export const MAX_LINES = 9
export const MAX_PER_ITEM = 20
export const MAX_MEALS_PER_DROP = 80

export const SINGLE = '1-day'
export const planForTerm = (menu, term, meal) => plansForMeal(menu, meal).find((p) => p.term === term) ?? null

// Price of one of an item, bought once.
export const singlePrice = (item, meal) => (isTestItem(item) ? TEST_ITEM.price : planForTerm(item.menu, SINGLE, meal).price)

// The order screen keeps a simple basket: items [{ menu, bowlSlug, quantity, once }] that all travel
// together, plus one optional plan length (`term`) for the whole basket. An item marked `once`
// stays a single meal even when the rest becomes a plan. This turns it into order lines.
export function linesForItems({ items, term = SINGLE, meal, startDate, weekdays, slot }) {
  return items.map((item) => {
    const plan = isTestItem(item) ? findPlan('protein_bowl', TEST_ITEM.slug) : (!item.once && planForTerm(item.menu, term, meal)) || planForTerm(item.menu, SINGLE, meal)
    return { menu: item.menu, planId: plan.id, bowlSlug: item.bowlSlug ?? '', quantity: item.quantity, meal, startDate, weekdays, slot }
  })
}

// The plan lengths every repeating item offers (bowls stop at 2 weeks), priced for those items.
export function planChoices(items) {
  const repeating = items.filter((item) => !item.once && !isTestItem(item))
  if (!repeating.length) return []
  const terms = MENU_ORDER.flatMap((id) => MENUS[id].plans.map((p) => p.term))
  return [...new Set(terms)]
    .filter((term) => repeating.every((item) => planForTerm(item.menu, term)))
    .map((term) => {
      const plans = repeating.map((item) => ({ plan: planForTerm(item.menu, term), qty: item.quantity }))
      return {
        term,
        boxes: plans[0].plan.boxes,
        total: plans.reduce((sum, { plan, qty }) => sum + plan.total * qty, 0),
        perDay: plans.reduce((sum, { plan, qty }) => sum + plan.price * qty, 0),
        savings: plans.reduce((sum, { plan, qty }) => sum + plan.savings * qty, 0),
      }
    })
}

export const lineLabel = (line) => {
  const plan = findPlan(line.menu, line.planId, line.meal)
  return `${MENUS[line.menu]?.name ?? 'Meal'}${plan ? ` · ${plan.boxes === 1 ? 'single meal' : plan.name}` : ''}`
}

/**
 * lines: [{ menu, planId, bowlSlug, quantity, meal, startDate, weekdays, slot }]
 * One delivery fee per drop (same date, meal and slot), not per meal: two meals in one bag
 * cost one trip. A drop is free if any meal in it belongs to a plan that gets free delivery.
 * Returns null if any line is invalid, else a quote that may carry `problem`.
 */
export function quoteBasket({ lines, allergies = [], closed = [], roadKm = null, extras = [], extrasCatalog = [] }) {
  if (!Array.isArray(lines) || !lines.length || lines.length > MAX_LINES) return null
  const quotes = []
  for (const line of lines) {
    const q = quoteOrder({ ...line, allergies, closed, roadKm: null })
    if (!q) return null
    quotes.push(q)
  }
  const problemIndex = quotes.findIndex((q) => q.problem)
  let problem = problemIndex >= 0 ? `${lineLabel(lines[problemIndex])}: ${quotes[problemIndex].problem}` : null
  if (quotes.reduce((sum, q) => sum + q.quantity, 0) > MAX_MEALS_PER_DROP) {
    problem = `For more than ${MAX_MEALS_PER_DROP} meals in one order, please WhatsApp us so the kitchen can plan for it.`
  }

  const menus = [...new Set(lines.map((l) => l.menu))]
  const extrasPriced = priceExtras(extras, extrasCatalog.filter((x) => x.menus.some((m) => menus.includes(m))))
  const mealsTotal = quotes.reduce((sum, q) => sum + q.mealsTotal, 0)

  const perDelivery = roadKm == null ? 0 : deliveryFeeFor(roadKm) ?? 0
  const valueWaiver = FREE_DELIVERY_ORDER_VALUE != null && mealsTotal + extrasPriced.total >= FREE_DELIVERY_ORDER_VALUE
  const drops = new Map()
  quotes.forEach((q, i) => {
    const waived = FREE_DELIVERY_MIN_MEALS != null && q.plan.boxes >= FREE_DELIVERY_MIN_MEALS
    for (const s of q.schedule) {
      const key = `${s.date}|${lines[i].meal}|${lines[i].slot}`
      const drop = drops.get(key) ?? { firstLine: i, waived: false, food: false }
      drop.food ||= !isTestItem(lines[i])
      drop.waived ||= waived
      drops.set(key, drop)
    }
  })
  const lineFees = quotes.map(() => 0)
  let charged = 0
  for (const drop of drops.values()) {
    if (perDelivery > 0 && drop.food && !drop.waived && !valueWaiver) {
      lineFees[drop.firstLine] += perDelivery
      charged += 1
    }
  }
  const deliveryFee = perDelivery * charged

  return {
    lines: quotes.map((q, i) => ({ ...lines[i], quote: q, deliveryFee: lineFees[i] })),
    problem,
    mealsTotal,
    perDeliveryFee: perDelivery,
    drops: drops.size,
    chargedDrops: charged,
    feeWaived: perDelivery > 0 && charged < drops.size,
    deliveryFee,
    extras: extrasPriced.lines,
    extrasTotal: extrasPriced.total,
    total: mealsTotal + deliveryFee + extrasPriced.total,
    savings: quotes.reduce((sum, q) => sum + q.savings, 0),
    meals: quotes.reduce((sum, q) => sum + q.schedule.length * q.quantity, 0),
  }
}
