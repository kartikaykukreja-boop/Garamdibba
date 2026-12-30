import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { getSession } from '../../lib/auth.js'
import { createAdminClient, supabaseConfigured } from '../../lib/supabase/server.js'
import { DELIVERY_RADIUS_KM, KITCHEN, testItemEnabled } from '../../lib/config.js'
import { MENUS, findPlan } from '../../lib/catalog.js'
import { SINGLE } from '../../lib/basket.js'
import { closedDatesForDisplay, extrasForDisplay } from '../../lib/orderData.js'
import { addDays, todayIST } from '../../lib/dates.js'
import { MAX_DELIVERY_KM } from '../../lib/rules.js'
import { bowls } from '../../siteData.js'
import OrderFlow from './OrderFlow.jsx'

export const metadata = { title: 'Order online | Garam Dibba', robots: { index: false } }

const UUID = /^[0-9a-f-]{36}$/i

// Site buttons link here as /order?plan=<plan id> or /order?bowl=<bowl slug>.
// "Order again" links use /order?again=<order id> (same meal tomorrow, or renew a plan).
function initialFromParams({ plan, bowl, menu }) {
  const fromPlan = Object.values(MENUS).find((m) => findPlan(m.id, plan))
  const bowlSlug = bowls.some((b) => b.slug === bowl) ? bowl : ''
  const menuId = fromPlan?.id ?? (MENUS[menu] ? menu : bowlSlug ? 'protein_bowl' : null)
  // A plan or bowl link starts with that meal already in the basket; ?menu= just opens the menu.
  return {
    items: fromPlan || bowlSlug ? [{ menu: menuId, bowlSlug: menuId === 'protein_bowl' ? bowlSlug : '', quantity: 1 }] : [],
    term: fromPlan ? findPlan(menuId, plan).term : bowlSlug ? SINGLE : null,
    meal: fromPlan?.id === 'north_indian' ? findPlan(menuId, plan).meal : null,
    fromLink: Boolean(fromPlan || bowlSlug || MENUS[menu]),
  }
}

export default async function OrderPage({ searchParams }) {
  await connection()
  if (!supabaseConfigured()) redirect('/setup-needed')
  const params = await searchParams
  const admin = createAdminClient()
  const [session, closedDates, extrasRows] = await Promise.all([getSession(), closedDatesForDisplay(admin), extrasForDisplay(admin)])
  const closed = closedDates ?? []
  const extras = extrasRows ?? []

  const initial = initialFromParams(params)

  // Staff land on their own screen: admins handle orders in Kitchen admin, riders see their drops.
  // They can still order for themselves with /order?as=customer (the "Order" tab in their menu).
  const staffHome = { admin: '/admin', rider: '/rider' }[session?.profile.role]
  if (staffHome && params.as !== 'customer' && !initial.fromLink && !params.again) redirect(staffHome)

  // One-tap reorder: the same basket (every meal bought together), meal and slot. Single meals repeat tomorrow; plans renew
  // from the day after the last box.
  if (session && UUID.test(params.again ?? '')) {
    const { data: prev } = await admin
      .from('orders')
      .select('id, user_id, checkout_id, menu, plan_id, bowl_choice, quantity, meal, slot, weekdays, deliveries(delivery_date)')
      .eq('id', params.again)
      .maybeSingle()
    if (prev && prev.user_id === session.user.id) {
      const last = prev.deliveries.map((d) => d.delivery_date).sort().at(-1)
      const crossSell = MENUS[params.menu] && params.menu !== prev.menu
      const menu = crossSell ? params.menu : prev.menu
      const { data: together } =
        prev.checkout_id && !crossSell
          ? await admin
              .from('orders')
              .select('menu, plan_id, bowl_choice, quantity, order_number')
              .eq('checkout_id', prev.checkout_id)
              .eq('user_id', session.user.id)
              .eq('meal', prev.meal)
              .eq('slot', prev.slot)
              .order('order_number')
          : { data: null }
      const term = crossSell ? SINGLE : findPlan(prev.menu, prev.plan_id)?.term ?? SINGLE
      Object.assign(initial, {
        items: crossSell
          ? [{ menu, bowlSlug: '', quantity: prev.quantity }]
          : (together?.length ? together : [prev]).map((o) => ({
              menu: o.menu,
              bowlSlug: o.bowl_choice ?? '',
              quantity: o.quantity,
              once: term !== SINGLE && findPlan(o.menu, o.plan_id)?.term === SINGLE,
            })),
        term,
        meal: prev.meal ?? 'lunch',
        slot: prev.slot,
        weekdays: prev.weekdays,
        startDate: prev.plan_id.endsWith('1-day') || crossSell ? addDays(todayIST(), 1) : addDays(last ?? todayIST(), 1),
        again: true,
        fromLink: true,
      })
    }
  }

  const p = session?.profile
  const saved = p
    ? {
        email: session.user.email,
        name: p.full_name ?? '',
        phone: p.phone ?? '',
        addressLine: p.address_line ?? '',
        landmark: p.address_landmark ?? '',
        point: p.lat != null && p.lng != null ? { lat: p.lat, lng: p.lng } : null,
        roadKm: p.road_km != null ? Number(p.road_km) : null,
        deliveryNote: p.delivery_note ?? '',
        deliveryContact: p.delivery_contact ?? '',
        allergies: p.allergies ?? [],
        allergyOther: p.allergy_other ?? '',
        preferences: p.preferences ?? [],
        handoff: p.handoff ?? null,
        isOffice: p.is_office ?? false,
        receptionOk: p.reception_ok ?? true,
        defaultMeal: p.default_meal ?? null,
        defaultSlot: p.default_slot ?? null,
        company: p.company?.active ? { name: p.company.name } : null,
      }
    : null

  return (
    <main className="app-page order-page">
      <div className="shell">
        <OrderFlow
          kitchen={KITCHEN}
          radiusKm={Math.min(DELIVERY_RADIUS_KM, MAX_DELIVERY_KM)}
          closed={closed}
          extrasCatalog={extras}
          saved={saved}
          initial={initial}
          testItem={testItemEnabled()}
        />
      </div>
    </main>
  )
}
