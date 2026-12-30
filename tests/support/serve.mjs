// The fake backend with sample data, for looking at signed-in pages without real customer data.
// Run: node tests/support/serve.mjs, then start the site with
//   NEXT_PUBLIC_SUPABASE_URL=http://localhost:54999 SUPABASE_SECRET_KEY=x NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=x ADMIN_MFA_REQUIRED=false
// and set the cookie this prints.
import { addDays, todayIST } from '../../src/lib/dates.js'
import { sessionCookie, startFakeBackend } from './fakeBackend.mjs'

const user = { id: '11111111-1111-4111-8111-111111111111', email: 'sample@example.com', email_confirmed_at: '2026-01-01T00:00:00Z' }
const uuid = (n) => `22222222-2222-4222-8222-${String(n).padStart(12, '0')}`
const today = todayIST()
const company = { id: uuid(900), name: 'Sample Company', join_code: 'K7MPQ2', active: true, wallet_balance: 42000, monthly_limit: 60000, employee_monthly_limit: 4000, created_at: '2026-10-01T00:00:00Z', members: [{ count: 1 }] }
const profile = { id: user.id, email: user.email, full_name: 'Sample Person', phone: '9000000000', role: 'admin', company_id: company.id, company_role: 'hr', company, lat: 30.37, lng: 78.09, road_km: 1.2, address_line: '12 Sample Road, Dehradun', handoff: 'door', created_at: '2026-10-01T00:00:00Z' }

const orders = Array.from({ length: 32 }, (_, i) => ({
  id: uuid(i), order_number: 1100 - i, user_id: user.id, company_id: null, company: null, payment_method: 'online', status: i ? 'completed' : 'confirmed',
  menu: 'north_indian', plan_id: '1-week', plan_name: 'Everyday Dabba: 1 week', bowl_choice: null, quantity: 1, boxes: 6, total: 870, delivery_fee: 0, extras: [], extras_total: 0, meals_total: 870,
  start_date: today, meal: 'lunch', slot: '13:00', weekdays: [1, 2, 3, 4, 5, 6], customer_name: 'Sample Person', customer_phone: '9000000000', address_line: '12 Sample Road, near the long-named housing society, Dehradun', lat: 30.37, lng: 78.09, distance_km: 1.2, road_km: 1.2, handoff: 'door', allergies: [], preferences: [],
  created_at: new Date(Date.now() - i * 864e5).toISOString(), paid_at: new Date(Date.now() - i * 864e5).toISOString(), razorpay_payment_id: 'pay_SAMPLE12345',
}))
const deliveries = orders.flatMap((o, i) => Array.from({ length: i ? 1 : 6 }, (_, n) => ({
  id: uuid(1000 + i * 10 + n), order_id: o.id, user_id: user.id, rider_id: user.id, delivery_date: addDays(today, n), item_name: 'Everyday Dabba: Rajma Chawal', quantity: 1, status: i ? 'delivered' : 'scheduled', meal: 'lunch', slot: '13:00', kind: 'regular', extras: [], created_at: o.created_at, delivered_at: i ? o.created_at : null,
})))
for (const o of orders) o.deliveries = deliveries.filter((d) => d.order_id === o.id)
const withOrder = deliveries.slice(0, 9).map((d) => ({ ...d, order: { ...orders.find((o) => o.id === d.order_id), deliveries: undefined } }))

const { url } = await startFakeBackend({
  user,
  port: Number(process.env.PORT || 54999),
  tables: { profiles: [profile], companies: [company], orders, deliveries: withOrder, extras: [{ id: 'coke', name: 'Diet Coke', kind: 'drink', price: 40, mrp: 40, stock: 5, active: true, menus: ['north_indian', 'protein_bowl'], sort: 1 }] },
})
const cookie = sessionCookie(user)
console.log(`${url}\n${cookie.name}=${cookie.value}`)
