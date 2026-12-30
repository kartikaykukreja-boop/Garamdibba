import Link from 'next/link'
import { Suspense } from 'react'
import { requireRole } from '../../lib/auth.js'
import { createAdminClient } from '../../lib/supabase/server.js'
import { addDays, formatDate, formatDateTime, formatTime, isValidYmd, todayIST } from '../../lib/dates.js'
import { DELIVERY_STATUS, KITCHEN_NEXT_STATUS, ORDER_STATUS, rupees } from '../../lib/status.js'
import { signedPhotoUrls } from '../../lib/orderData.js'
import { ALLERGENS_VERIFIED, TEST_ITEM } from '../../lib/catalog.js'
import { HANDOFFS, MEALS, MEAL_ORDER, PREFERENCES, REPORT_REASONS, allergenTicket, slotLabel } from '../../lib/rules.js'
import StatusPill from '../../components/StatusPill.jsx'
import Flash from '../../components/Flash.jsx'
import Pagination from '../../components/Pagination.jsx'
import { CardSkeleton } from '../../components/Skeleton.jsx'
import SubmitButton from '../../components/SubmitButton.jsx'
import { pageRange, pageRows } from '../../lib/paging.js'
import { log } from '../../lib/log.js'
import UserSearch from './UserSearch.jsx'
import AdminTabPending from './AdminTabPending.jsx'
import './kitchen.css'
import {
  addClosedDate,
  adjustWallet,
  cancelOrder,
  removeClosedDate,
  resolveReport,
  saveExtra,
  setCompanyActive,
  setDeliveryStatus,
  setUserRole,
} from './actions.js'

export const metadata = { title: 'Kitchen admin | Garam Dibba', robots: { index: false } }

const TABS = [
  { id: 'deliveries', label: 'Kitchen schedule' },
  { id: 'orders', label: 'Orders' },
  { id: 'reports', label: 'Reports' },
  { id: 'catalog', label: 'Add-ons & dates' },
  { id: 'waitlist', label: 'Waitlist' },
  { id: 'companies', label: 'Companies' },
  { id: 'users', label: 'Team access' },
]

const MESSAGES = {
  saved: 'Saved.',
  cancelled: 'Order cancelled.',
  wallet: 'Company budget updated.',
  report_make_up: 'Report resolved: make-up box booked, credit restored.',
  report_refund: 'Report resolved: one box refunded (Razorpay refund due, or company budget credited).',
  report_rejected: 'Report closed. Share the rider’s photo and location with the customer.',
  closed: 'Closed date added. Customers can’t order for that day.',
  changed: 'This delivery changed since you opened the page. Check its current status and try again.',
  amount: 'Enter an amount like 5000 (add) or -500 (deduct).',
  balance: 'That would make the budget negative.',
  self: 'You can’t remove your own admin access.',
  extra: 'Enter numbers for price, MRP and stock (leave MRP or stock empty if not needed).',
  mrp: 'Packaged goods can’t be sold above MRP.',
  generic: 'Something went wrong. Please try again.',
}

const HANDOFF_SHORT = Object.fromEntries(HANDOFFS.map((h) => [h.id, h.short]))
const PREF_LABEL = Object.fromEntries(PREFERENCES.map((p) => [p.id, p.label]))

export default async function AdminPage({ searchParams }) {
  const [params, { profile }] = await Promise.all([searchParams, requireRole(['admin'], '/admin')])
  const tab = TABS.some((t) => t.id === params.tab) ? params.tab : 'deliveries'
  const date = isValidYmd(params.date) ? params.date : todayIST()
  const meal = MEAL_ORDER.includes(params.meal) ? params.meal : 'all'
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 80) : ''
  const admin = createAdminClient()
  const section = TABS.find((entry) => entry.id === tab)

  return (
    <main className="app-page">
      <div className="shell">
        <Flash params={params} messages={MESSAGES} />
        {params.msg === 'cancelled' && Number(params.refund) > 0 && (
          <p className="app-alert">Refund due: {rupees(params.refund)}. Company orders were refunded to the budget automatically. For online payments, refund it from the Razorpay dashboard.</p>
        )}

        <header className="app-head app-head-row">
          <div>
            <p className="eyebrow">Kitchen admin</p>
            <h1 className="app-title">Kitchen orders</h1>
          </div>
        </header>
        <nav className="app-segment app-tabs" aria-label="Admin sections">
          {TABS.slice(0, 2).map((t) => (
            <Link key={t.id} href={`/admin?tab=${t.id}${isValidYmd(params.date) ? `&date=${date}&meal=${meal}` : ''}`} className={tab === t.id ? 'is-active' : undefined} aria-current={tab === t.id ? 'page' : undefined} scroll={false}>
              {t.label}<AdminTabPending />
            </Link>
          ))}
        </nav>
        <details className="kitchen-tools" open={TABS.slice(2).some((entry) => entry.id === tab)}>
          <summary>More admin tools</summary>
          <nav className="app-segment app-tabs" aria-label="More admin tools">
            {TABS.slice(2).map((t) => (
              <Link key={t.id} href={`/admin?tab=${t.id}`} className={tab === t.id ? 'is-active' : undefined} aria-current={tab === t.id ? 'page' : undefined} scroll={false}>
                {t.label}<AdminTabPending />
              </Link>
            ))}
          </nav>
        </details>

        <div className="admin-body">
          <Suspense key={JSON.stringify([tab, date, meal, params.pending, params.page])} fallback={<div className="admin-loading"><p className="sr-only" role="status">Loading {section.label.toLowerCase()}…</p><CardSkeleton lines={8} /></div>}>
            {tab === 'deliveries' && <DeliveriesTab admin={admin} date={date} meal={meal} />}
            {tab === 'orders' && <OrdersTab admin={admin} showPending={params.pending === '1'} page={params.page} />}
            {tab === 'reports' && <ReportsTab admin={admin} page={params.page} />}
            {tab === 'catalog' && <CatalogTab admin={admin} />}
            {tab === 'waitlist' && <WaitlistTab admin={admin} page={params.page} />}
            {tab === 'companies' && <CompaniesTab admin={admin} />}
            {tab === 'users' && <UsersTab admin={admin} query={q} myId={profile.id} />}
          </Suspense>
        </div>
      </div>
    </main>
  )
}

const deliveryUrl = (date, meal = 'all') => `/admin?tab=deliveries&date=${date}&meal=${meal}`
const prepStatuses = ['scheduled', 'preparing']
const riderQuery = (admin) => admin.from('profiles').select('id, full_name, email, phone, role').in('role', ['rider', 'admin']).order('full_name')

function LoadError({ section, error }) {
  log.error('admin_load_failed', { section, error })
  return <p className="app-alert app-alert-error" role="alert">Couldn’t load {section}. Refresh this page to try again.</p>
}


function OrderNotes({ order }) {
  const allergies = allergenTicket(order.allergies ?? [])
  const preferences = order.preferences?.map((item) => PREF_LABEL[item] ?? item) ?? []
  const notes = [...new Set([order.delivery_note, order.notes].filter(Boolean))]
  if (!allergies.length && !order.allergy_other && !notes.length && !preferences.length) return null
  return (
    <div className="kitchen-notes">
      {(allergies.length > 0 || order.allergy_other) && (
        <p className="ticket-allergy"><strong>Allergy:</strong> {[...allergies, order.allergy_other].filter(Boolean).join(' · ')}</p>
      )}
      {notes.map((note) => <p key={note}><strong>Customer note:</strong> {note}</p>)}
      {preferences.length > 0 && <p><strong>Preferences:</strong> {preferences.join(', ')}</p>}
    </div>
  )
}

async function DeliveriesTab({ admin, date, meal }) {
  const backTo = deliveryUrl(date, meal)
  const today = todayIST()
  let query = admin.from('deliveries')
    .select('id, status, item_name, quantity, meal, slot, extras, order:orders!inner(id, order_number, plan_id, customer_name, customer_phone, address_line, address_landmark, notes, delivery_note, delivery_contact, handoff, allergies, allergy_other, preferences)')
    .eq('delivery_date', date)
    .order('slot').order('id')
  let upcoming = admin.from('deliveries')
    .select('delivery_date, order:orders!inner(plan_id)')
    .gte('delivery_date', date < today ? today : addDays(date, 1))
    .in('status', prepStatuses)
    .neq('order.plan_id', TEST_ITEM.slug)
    .order('delivery_date')
    .limit(1)
  if (meal !== 'all') {
    query = query.eq('meal', meal)
    upcoming = upcoming.eq('meal', meal)
  }
  const [result, nextDate] = await Promise.all([query, upcoming.maybeSingle()])
  if (result.error) return <LoadError section="the kitchen schedule" error={result.error} />
  const deliveries = result.data.filter((d) => d.order.plan_id !== TEST_ITEM.slug)
  const paymentTests = result.data.filter((d) => d.order.plan_id === TEST_ITEM.slug)
  const count = (statuses) => deliveries.filter((d) => statuses.includes(d.status)).reduce((total, d) => total + d.quantity, 0)
  const meals = meal === 'all' ? MEAL_ORDER : [meal]

  return (
    <>
      <section className="app-card kitchen-overview">
        <h2 className="app-subtitle">{date === today ? 'Today’s deliveries' : formatDate(date)}</h2>
        <nav className="kitchen-days" aria-label="Delivery date">
          <Link className="button button-small button-cream" href={deliveryUrl(today, meal)} aria-current={date === today ? 'date' : undefined}>Today</Link>
          <Link className="button button-small button-cream" href={deliveryUrl(addDays(today, 1), meal)} aria-current={date === addDays(today, 1) ? 'date' : undefined}>Tomorrow</Link>
          {nextDate.data && <Link className="text-link" href={deliveryUrl(nextDate.data.delivery_date, meal)}>Next scheduled · {formatDate(nextDate.data.delivery_date)}</Link>}
        </nav>
        <details>
          <summary>Choose another date or meal</summary>
          <form className="app-inline-form admin-date" method="get">
            <input type="hidden" name="tab" value="deliveries" />
            <label className="app-field">
              <span>Delivery date</span>
              <input type="date" name="date" defaultValue={date} />
            </label>
            <label className="app-field">
              <span>Meal</span>
              <select name="meal" defaultValue={meal}>
                <option value="all">Lunch and dinner</option>
                {MEAL_ORDER.map((id) => <option key={id} value={id}>{MEALS[id].label}</option>)}
              </select>
            </label>
            <SubmitButton className="button button-small">Show orders</SubmitButton>
          </form>
        </details>
        {nextDate.error && <LoadError section="the next delivery date" error={nextDate.error} />}
      </section>

      <div className="stat-row kitchen-counts" aria-label="Box counts">
        <div className="stat-tile"><span>To cook</span><strong>{count(['scheduled'])}</strong></div>
        <div className="stat-tile"><span>Cooking</span><strong>{count(['preparing'])}</strong></div>
        <div className="stat-tile"><span>Sent out</span><strong>{count(['out_for_delivery'])}</strong></div>
        <div className="stat-tile"><span>Delivered</span><strong>{count(['delivered'])}</strong></div>
      </div>

      {meals.map((id) => {
        const rows = deliveries.filter((d) => d.meal === id)
        return (
          <section key={id} className="kitchen-meal" aria-label={MEALS[id].label}>
            <h2 className="app-subtitle">{MEALS[id].label}</h2>
            {rows.length ? (
              <ul className="kitchen-tickets">
                {rows.map((d) => {
                  const o = d.order
                  const next = KITCHEN_NEXT_STATUS[d.status]
                  return (
                    <li className="app-card kitchen-ticket" key={d.id}>
                      <div className="kitchen-ticket-head">
                        <Link href={`/orders/${o.id}`}>Order #{o.order_number}</Link>
                        <StatusPill status={d.status} map={DELIVERY_STATUS} />
                      </div>
                      <p className="kitchen-dish"><strong>{d.quantity} × {d.item_name}</strong></p>
                      <p className="app-muted">{o.customer_name} · {slotLabel(d.meal, d.slot) || 'No delivery time set'}</p>
                      <OrderNotes order={o} />
                      {!!d.extras?.length && <p><strong>Pack with it:</strong> {d.extras.map((item) => `${item.qty} × ${item.name}`).join(', ')}</p>}
                      {next && (
                        <form action={setDeliveryStatus}>
                          <input type="hidden" name="delivery_id" value={d.id} />
                          <input type="hidden" name="expected_status" value={d.status} />
                          <input type="hidden" name="status" value={next.value} />
                          <input type="hidden" name="back" value={backTo} />
                          <SubmitButton className="button">{next.label}</SubmitButton>
                        </form>
                      )}
                      <details>
                        <summary>Address and phone</summary>
                        <p>{o.address_line}{o.address_landmark && ` · near ${o.address_landmark}`}</p>
                        {o.customer_phone && <a href={`tel:+91${o.customer_phone}`}>{o.customer_phone}</a>}
                        {o.delivery_contact && <p>Delivery contact: {o.delivery_contact}</p>}
                        {o.handoff && <p>{HANDOFF_SHORT[o.handoff]}</p>}
                      </details>
                    </li>
                  )
                })}
              </ul>
            ) : <p className="app-card app-muted">No {MEALS[id].label.toLowerCase()} deliveries for this date.</p>}
          </section>
        )
      })}
      {paymentTests.length > 0 && (
        <details className="app-card">
          <summary>Payment tests ({paymentTests.length})</summary>
          <p className="app-muted">These orders do not need cooking or delivery.</p>
          <ul className="prep-list">
            {paymentTests.map(({ id, order }) => <li key={id}><Link href={`/orders/${order.id}`}>#{order.order_number} · Payment test</Link></li>)}
          </ul>
        </details>
      )}
    </>
  )
}

const ORDERS_PER_PAGE = 25

async function OrdersTab({ admin, showPending, page: pageParam }) {
  const { page, from, to } = pageRange(pageParam, ORDERS_PER_PAGE)
  const pageHref = (n) => `/admin?tab=orders${showPending ? '&pending=1' : ''}&page=${n}`
  let query = admin
    .from('orders')
    .select('id, order_number, customer_name, customer_phone, plan_id, plan_name, quantity, total, delivery_fee, extras_total, meal, slot, payment_method, status, created_at, paid_at, start_date, refund_due, razorpay_payment_id, notes, delivery_note, allergies, allergy_other, preferences, company:companies(name), deliveries(delivery_date)')
    .order('delivery_date', { referencedTable: 'deliveries' })
    .limit(1, { referencedTable: 'deliveries' })
  if (!showPending) query = query.neq('status', 'pending_payment')
  const { data, error } = await query.order('created_at', { ascending: false }).order('id').range(from, to)
  if (error) return <LoadError section="orders" error={error} />
  const { rows: orders, hasMore } = pageRows(data, ORDERS_PER_PAGE)

  return (
    <section className="app-card">
      <h2 className="app-subtitle">Latest orders</h2>
      <nav className="app-segment" aria-label="Order status filter">
        <Link href="/admin?tab=orders" className={!showPending ? 'is-active' : undefined} aria-current={!showPending ? 'page' : undefined}>Confirmed &amp; closed</Link>
        <Link href="/admin?tab=orders&pending=1" className={showPending ? 'is-active' : undefined} aria-current={showPending ? 'page' : undefined}>Include pending payments</Link>
      </nav>
      {showPending && <p className="app-hint">Pending payments haven’t been confirmed by the site and don’t appear in the kitchen schedule.</p>}
      <div className="table-wrap">
        <table className="app-table">
          <thead>
            <tr><th>Order</th><th>Placed</th><th>Customer</th><th>Plan</th><th>Delivery schedule</th><th className="num">Total</th><th>Payment</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {orders?.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/orders/${o.id}`}>#{o.order_number}</Link></td>
                <td>{formatDateTime(o.created_at)}</td>
                <td className="cell-wide">{o.customer_name}<br /><small className="app-muted">{o.customer_phone}</small><OrderNotes order={o} /></td>
                <td>{o.plan_name}{o.quantity > 1 && ` × ${o.quantity}`}<br /><small className="app-muted">{MEALS[o.meal]?.label}, {slotLabel(o.meal, o.slot)}</small></td>
                <td>
                  {o.plan_id === TEST_ITEM.slug
                    ? <>{o.deliveries?.[0] ? <Link href={deliveryUrl(o.deliveries[0].delivery_date, o.meal)}>Payment test</Link> : 'Payment test'}<br /><small className="app-muted">No food delivery</small></>
                    : o.deliveries?.[0] ? <Link href={deliveryUrl(o.deliveries[0].delivery_date, o.meal)}>{formatDate(o.deliveries[0].delivery_date)}</Link>
                    : o.status === 'confirmed' ? <strong className="app-danger">Confirmed but no delivery rows</strong>
                    : o.status === 'pending_payment' ? <small className="app-muted">Requested {formatDate(o.start_date)}</small> : '—'}
                </td>
                <td className="num">{rupees(o.total)}{(o.delivery_fee > 0 || o.extras_total > 0) && <><br /><small className="app-muted">{o.delivery_fee > 0 && `fee ${rupees(o.delivery_fee)}`}{o.delivery_fee > 0 && o.extras_total > 0 && ' · '}{o.extras_total > 0 && `add-ons ${rupees(o.extras_total)}`}</small></>}</td>
                <td>{o.payment_method === 'company' ? o.company?.name ?? 'Company' : o.paid_at || o.razorpay_payment_id ? <>Paid online<br /><small className="app-muted">{o.razorpay_payment_id}</small></> : 'No payment confirmed'}</td>
                <td>
                  <StatusPill status={o.status} map={ORDER_STATUS} />
                  {o.refund_due && <><br /><small className="app-danger">Refund {rupees(o.refund_due)} on Razorpay</small></>}
                </td>
                <td>
                  {o.status === 'confirmed' && (
                    <form action={cancelOrder}>
                      <input type="hidden" name="order_id" value={o.id} />
                      <input type="hidden" name="back" value={pageHref(page)} />
                      <details>
                        <summary>Manage</summary>
                        <SubmitButton className="app-linkbutton app-danger">Cancel remaining</SubmitButton>
                      </details>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={9} className="app-muted">{page > 1 ? 'No older orders.' : 'No orders match this filter.'}</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} hasMore={hasMore} href={pageHref} label="Order pages" />
      <p className="app-hint">Cancelling refunds unused credits minus the plan discount (used meals are re-priced at the single-meal price), plus unused delivery fees and add-ons.</p>
    </section>
  )
}

const REPORTS_PER_PAGE = 15

async function ReportsTab({ admin, page: pageParam }) {
  const { page, from, to } = pageRange(pageParam, REPORTS_PER_PAGE)
  const pageHref = (n) => `/admin?tab=reports&page=${n}`
  const reportsQuery = admin
    .from('delivery_reports')
    .select('id, reason, note, photo_path, status, resolution_note, created_at, resolved_at, user_id, rider_id, delivery:deliveries(id, delivery_date, meal, slot, item_name, delivered_at, handoff_result, proof_path, proof_distance_m), order:orders(id, order_number, customer_name, customer_phone, address_line, boxes), rider:profiles!delivery_reports_rider_id_fkey(full_name, email)')
    .order('created_at', { ascending: false })
    .order('id')
    .range(from, to)
  // Repeats are looked for across the last 60 reports, whichever page is open.
  const recentQuery = admin
    .from('delivery_reports')
    .select('rider_id, order:orders(address_line), rider:profiles!delivery_reports_rider_id_fkey(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(60)
  const [{ data, error }, recent] = await Promise.all([reportsQuery, recentQuery])
  if (error || recent.error) return <LoadError section="reports" error={error ?? recent.error} />
  const { rows: list, hasMore } = pageRows(data, REPORTS_PER_PAGE)
  const photos = await signedPhotoUrls(admin, list.flatMap((r) => [r.photo_path, r.delivery?.proof_path]))
  const reasonLabel = Object.fromEntries(REPORT_REASONS.map((r) => [r.id, r.label]))

  // Repeated reports from one address or against one rider, for review.
  const byAddress = new Map()
  const byRider = new Map()
  for (const r of recent.data ?? []) {
    if (r.order?.address_line) byAddress.set(r.order.address_line, (byAddress.get(r.order.address_line) ?? 0) + 1)
    const rider = r.rider?.full_name || r.rider?.email
    if (rider) byRider.set(rider, (byRider.get(rider) ?? 0) + 1)
  }
  const repeats = [...byAddress, ...byRider].filter(([, n]) => n > 1)

  return (
    <>
      {repeats.length > 0 && (
        <p className="app-alert">Repeated reports: {repeats.map(([who, n]) => `${who} (${n})`).join(' · ')}</p>
      )}
      <ul className="report-list">
        {list.map((r) => (
          <li key={r.id} className={`app-card report-card ${r.status === 'open' ? 'is-open' : ''}`}>
            <div className="rider-card-head">
              <strong>{reasonLabel[r.reason]} · #{r.order?.order_number} · {r.order?.customer_name}</strong>
              <span className={`status-pill ${r.status === 'open' ? 'status-live' : 'status-muted'}`}>{r.status === 'open' ? 'Open' : r.status.replace('_', '-')}</span>
            </div>
            <p className="app-muted">
              Reported {formatDateTime(r.created_at)} · box {formatDate(r.delivery?.delivery_date)}, {slotLabel(r.delivery?.meal, r.delivery?.slot)} · {r.delivery?.item_name}
              <br />{r.order?.address_line} · <a href={`tel:+91${r.order?.customer_phone}`}>{r.order?.customer_phone}</a>
            </p>
            {r.note && <p>“{r.note}”</p>}
            <p className="app-muted">
              Rider: {r.rider?.full_name || r.rider?.email || 'not assigned'}
              {r.delivery?.delivered_at && <> · marked delivered {formatTime(r.delivery.delivered_at)}{r.delivery.handoff_result && ` (${r.delivery.handoff_result})`}</>}
              {r.delivery?.proof_distance_m != null && <> · {r.delivery.proof_distance_m} m from pin</>}
              {photos[r.delivery?.proof_path] && <> · <a href={photos[r.delivery.proof_path]} target="_blank" rel="noreferrer">rider’s photo</a></>}
              {photos[r.photo_path] && <> · <a href={photos[r.photo_path]} target="_blank" rel="noreferrer">customer’s photo</a></>}
            </p>
            {r.status === 'open' ? (
              <form action={resolveReport} className="app-inline-form">
                <input type="hidden" name="report_id" value={r.id} />
                <input type="hidden" name="back" value={pageHref(page)} />
                <select name="outcome" defaultValue={r.order?.boxes > 1 ? 'make_up' : 'refund'} aria-label="Outcome">
                  <option value="make_up">Our mistake: make-up box (credit restored)</option>
                  <option value="refund">Our mistake: refund this box</option>
                  <option value="rejected">Left as the customer chose: close</option>
                </select>
                <input name="note" placeholder="Note (optional)" aria-label="Resolution note" />
                <SubmitButton className="button button-small">Resolve</SubmitButton>
              </form>
            ) : (
              <p className="app-muted">Resolved {r.resolved_at && formatDateTime(r.resolved_at)}{r.resolution_note && ` · ${r.resolution_note}`}</p>
            )}
          </li>
        ))}
      </ul>
      {!list.length && <div className="app-card app-empty"><p>{page > 1 ? 'No older reports.' : 'No reports. Customers can report a box from their order page if it doesn’t arrive.'}</p></div>}
      <Pagination page={page} hasMore={hasMore} href={pageHref} label="Report pages" />
    </>
  )
}

async function CatalogTab({ admin }) {
  const [{ data: extras, error: extrasError }, { data: closed, error: closedError }] = await Promise.all([
    admin.from('extras').select('*').order('sort'),
    admin.from('closed_dates').select('*').gte('date', todayIST()).order('date'),
  ])
  if (extrasError || closedError) return <LoadError section="add-ons and closed dates" error={extrasError ?? closedError} />
  return (
    <div className="detail-grid">
      <section className="app-card">
        <h2 className="app-subtitle">Add-ons</h2>
        <p className="app-muted">Starter prices are placeholders: set the real ones before launch. Packaged goods must be at or below MRP. Leave stock empty for kitchen-made items; at 0 an item disappears from the site.</p>
        <div className="table-wrap">
          <table className="app-table">
            <thead><tr><th>Item</th><th>Price</th><th>MRP</th><th>Stock</th><th>On site</th><th /></tr></thead>
            <tbody>
              {extras?.map((x) => (
                <tr key={x.id}>
                  <td>{x.name}<br /><small className="app-muted">{x.kind}{x.note && ` · ${x.note}`}</small></td>
                  <td colSpan={5}>
                    <form action={saveExtra} className="app-row-form extra-form">
                      <input type="hidden" name="id" value={x.id} />
                      <input type="hidden" name="back" value="/admin?tab=catalog" />
                      <input name="price" defaultValue={x.price} inputMode="decimal" className="input-short" aria-label={`Price of ${x.name}`} />
                      <input name="mrp" defaultValue={x.mrp ?? ''} inputMode="decimal" className="input-short" aria-label={`MRP of ${x.name}`} />
                      <input name="stock" defaultValue={x.stock ?? ''} inputMode="numeric" className="input-short" aria-label={`Stock of ${x.name}`} />
                      <label className="pref-check"><input type="checkbox" name="active" defaultChecked={x.active} /> Show</label>
                      <SubmitButton className="app-linkbutton">Save</SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
              {!extras?.length && <tr><td colSpan={6} className="app-muted">Run supabase/migrations/002_ordering_spec.sql to add the starter catalogue.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="app-card">
        <h2 className="app-subtitle">Closed dates</h2>
        <p className="app-muted">Holidays and days off. Customers can’t order for these dates; plans skip them automatically.{' '}Sundays are always closed.</p>
        <form action={addClosedDate} className="app-inline-form">
          <input type="hidden" name="back" value="/admin?tab=catalog" />
          <input type="date" name="date" required aria-label="Closed date" min={todayIST()} />
          <input name="reason" placeholder="Reason, e.g. Diwali" aria-label="Reason" />
          <SubmitButton className="button button-small">Close this day</SubmitButton>
        </form>
        <ul className="prep-list">
          {closed?.map((c) => (
            <li key={c.date}>
              <span>{formatDate(c.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}{c.reason && ` · ${c.reason}`}</span>
              <form action={removeClosedDate}>
                <input type="hidden" name="date" value={c.date} />
                <input type="hidden" name="back" value="/admin?tab=catalog" />
                <SubmitButton className="app-linkbutton app-danger">Reopen</SubmitButton>
              </form>
            </li>
          ))}
        </ul>
        {!closed?.length && <p className="app-muted">No upcoming closed dates.</p>}
        <p className="app-hint">Dish allergen tags are {ALLERGENS_VERIFIED ? 'verified' : 'provisional until the kitchen verifies them (src/lib/catalog.js)'}.</p>
      </section>
    </div>
  )
}

const WAITLIST_PER_PAGE = 50

async function WaitlistTab({ admin, page: pageParam }) {
  const { page, from, to } = pageRange(pageParam, WAITLIST_PER_PAGE)
  const [{ data, error }, { count }] = await Promise.all([
    admin.from('waitlist').select('id, created_at, name, phone, road_km, address, lat, lng').order('created_at', { ascending: false }).order('id').range(from, to),
    admin.from('waitlist').select('id', { count: 'exact', head: true }),
  ])
  if (error) return <LoadError section="the waitlist" error={error} />
  const { rows, hasMore } = pageRows(data, WAITLIST_PER_PAGE)
  return (
    <section className="app-card">
      <h2 className="app-subtitle">Waitlist ({count ?? rows.length})</h2>
      <p className="app-muted">People outside the delivery zone. Use this to decide where to expand or open a pickup point.</p>
      <div className="table-wrap">
        <table className="app-table">
          <thead><tr><th>When</th><th>Name</th><th>Phone</th><th>Distance</th><th>Area</th></tr></thead>
          <tbody>
            {rows?.map((w) => (
              <tr key={w.id}>
                <td>{formatDateTime(w.created_at)}</td>
                <td>{w.name}</td>
                <td><a href={`tel:+91${w.phone}`}>{w.phone}</a></td>
                <td>{w.road_km != null ? `${w.road_km} km` : '—'}</td>
                <td className="cell-wide">{w.address || '—'} · <a href={`https://www.google.com/maps?q=${w.lat},${w.lng}`} target="_blank" rel="noreferrer">map</a></td>
              </tr>
            ))}
            {!rows?.length && <tr><td colSpan={5} className="app-muted">{page > 1 ? 'No older entries.' : 'Nobody on the waitlist yet.'}</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} hasMore={hasMore} href={(n) => `/admin?tab=waitlist&page=${n}`} label="Waitlist pages" />
    </section>
  )
}

async function CompaniesTab({ admin }) {
  const { data: companies, error } = await admin
    .from('companies')
    .select('id, name, join_code, wallet_balance, monthly_limit, employee_monthly_limit, active, created_at, members:profiles(count)')
    .order('created_at', { ascending: false })
  if (error) return <LoadError section="company accounts" error={error} />

  return (
    <section className="app-card">
      <h2 className="app-subtitle">Company accounts</h2>
      <p className="app-muted">To credit a bank transfer, enter a positive amount. To deduct, enter a negative amount.</p>
      <div className="table-wrap">
        <table className="app-table">
          <thead>
            <tr><th>Company</th><th>Code</th><th>Employees</th><th className="num">Budget</th><th>Adjust budget</th><th>Status</th></tr>
          </thead>
          <tbody>
            {companies?.map((c) => (
              <tr key={c.id} className={c.active ? undefined : 'is-muted'}>
                <td>{c.name}<br /><small className="app-muted">Since {formatDate(c.created_at.slice(0, 10))}</small></td>
                <td><code>{c.join_code}</code></td>
                <td>{c.members?.[0]?.count ?? 0}</td>
                <td className="num">{rupees(c.wallet_balance)}</td>
                <td>
                  <form action={adjustWallet} className="app-row-form">
                    <input type="hidden" name="company_id" value={c.id} />
                    <input type="hidden" name="back" value="/admin?tab=companies" />
                    <input name="amount" inputMode="numeric" placeholder="±₹" aria-label={`Amount for ${c.name}`} required className="input-short" />
                    <input name="note" placeholder="Note (e.g. NEFT ref)" aria-label="Note" />
                    <SubmitButton className="app-linkbutton">Apply</SubmitButton>
                  </form>
                </td>
                <td>
                  <form action={setCompanyActive}>
                    <input type="hidden" name="company_id" value={c.id} />
                    <input type="hidden" name="active" value={String(!c.active)} />
                    <input type="hidden" name="back" value="/admin?tab=companies" />
                    <SubmitButton className={c.active ? 'app-linkbutton app-danger' : 'app-linkbutton'}>{c.active ? 'Pause' : 'Reactivate'}</SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
            {!companies?.length && <tr><td colSpan={6} className="app-muted">No companies yet. HR creates one from their account page.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}

async function UsersTab({ admin, query: q, myId }) {
  let rows
  if (q) {
    // One search per column: the typed text is only ever a value, never part of the filter.
    const pattern = `%${q.replace(/[\\%_]/g, '\\$&')}%`
    const results = await Promise.all(
      ['email', 'full_name', 'phone'].map((column) =>
        admin.from('profiles').select('id, email, full_name, phone, role').ilike(column, pattern).limit(25),
      ),
    )
    const failure = results.find((result) => result.error)
    if (failure) return <LoadError section="user search" error={failure.error} />
    rows = [...new Map(results.flatMap((r) => r.data ?? []).map((p) => [p.id, p])).values()].slice(0, 25)
  } else {
    const { data, error } = await riderQuery(admin)
    if (error) return <LoadError section="staff accounts" error={error} />
    rows = data
  }

  return (
    <section className="app-card">
      <h2 className="app-subtitle">Users & riders</h2>
      <p className="app-muted">To add a rider: ask them to sign in once on this website, then search their email here and set the role to Rider. Everyone who signs in with an @garamdibba.com email becomes an admin automatically.</p>
      <UserSearch initial={q} />
      <div className="table-wrap">
        <table className="app-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>{u.full_name || '—'}</td>
                <td>{u.email}</td>
                <td>{u.phone || '—'}</td>
                <td>
                  <form action={setUserRole} className="app-row-form">
                    <input type="hidden" name="user_id" value={u.id} />
                    <input type="hidden" name="back" value={`/admin?tab=users&q=${encodeURIComponent(q)}`} />
                    <select name="role" defaultValue={u.role} aria-label={`Role for ${u.email}`} disabled={u.id === myId}>
                      <option value="customer">Customer</option>
                      <option value="rider">Rider</option>
                      <option value="admin">Admin</option>
                    </select>
                    {u.id !== myId && <SubmitButton className="app-linkbutton">Save</SubmitButton>}
                  </form>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={4} className="app-muted">{q ? `Nobody matches “${q}”. They need to sign in on the website once before they appear here.` : 'No riders or admins yet.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}
