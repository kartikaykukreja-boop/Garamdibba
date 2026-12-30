// A small in-memory stand-in for Supabase (login, tables, functions), for tests only.
// It understands just the parts of the API this site uses, so real order and payment code can
// run from start to finish without touching a real database.
import http from 'node:http'

const compare = {
  eq: (a, b) => String(a) === b,
  neq: (a, b) => String(a) !== b,
  gt: (a, b) => (typeof a === 'number' ? a > Number(b) : String(a) > b),
  gte: (a, b) => String(a) >= b,
  lte: (a, b) => String(a) <= b,
  is: (a, b) => String(a ?? null) === b,
  ilike: (a, b) => String(a ?? '').toLowerCase().includes(b.replace(/%/g, '').toLowerCase()),
  in: (a, b) => b.slice(1, -1).split(',').map((v) => v.replace(/^"|"$/g, '')).includes(String(a)),
}
const NOT_FILTERS = new Set(['select', 'order', 'limit', 'offset', 'on_conflict', 'columns', 'or'])

export async function startFakeBackend({ user, tables = {}, port = 0 }) {
  const db = { extras: [], closed_dates: [], deliveries: [], orders: [], profiles: [], companies: [], security_events: [], ...tables }
  const calls = []
  let nextNumber = 1000

  const rpc = {
    rate_limit_hit: () => 0,
    company_month_spend: () => 0,
    confirm_online_order({ p_order_id, p_payment_id }) {
      const o = db.orders.find((x) => x.id === p_order_id && x.status === 'pending_payment')
      if (!o) return false
      Object.assign(o, { status: 'confirmed', razorpay_payment_id: p_payment_id })
      return true
    },
    place_company_order({ p_order_id }) {
      const o = db.orders.find((x) => x.id === p_order_id && x.status === 'pending_payment')
      const c = db.companies.find((x) => x.id === o?.company_id)
      if (!o || !c) return 'invalid_order'
      if (c.wallet_balance < o.total) return 'insufficient_balance'
      c.wallet_balance -= o.total
      o.status = 'confirmed'
      return 'ok'
    },
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://fake')
    let text = ''
    for await (const chunk of req) text += chunk
    const body = text ? JSON.parse(text) : null
    const send = (status, data, headers = {}) => {
      res.writeHead(status, { 'content-type': 'application/json', ...headers })
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(data))
    }
    calls.push({ method: req.method, path: url.pathname, query: url.search })

    if (url.pathname === '/auth/v1/user') return req.headers.authorization?.includes('.') ? send(200, user) : send(401, { message: 'no session' })
    if (url.pathname.startsWith('/rest/v1/rpc/')) {
      const fn = rpc[url.pathname.split('/').pop()]
      return fn ? send(200, fn(body)) : send(404, { message: 'unknown function' })
    }
    const table = url.pathname.replace('/rest/v1/', '')
    if (!url.pathname.startsWith('/rest/v1/')) return send(404, { message: 'not found' })
    db[table] ??= []

    const filters = [...url.searchParams].filter(([k]) => !NOT_FILTERS.has(k) && !k.includes('.'))
    const matches = (row) => filters.every(([column, rule]) => {
      const dot = rule.indexOf('.')
      return compare[rule.slice(0, dot)](row[column], rule.slice(dot + 1))
    })

    if (req.method === 'POST') {
      const rows = (Array.isArray(body) ? body : [body]).map((r) => ({ created_at: new Date().toISOString(), status: 'pending_payment', ...r }))
      if (rows.some((r) => r.id && db[table].some((x) => x.id === r.id))) return send(409, { code: '23505', message: 'duplicate key value' })
      if (table === 'orders') rows.forEach((r) => (r.order_number = nextNumber++))
      db[table].push(...rows)
      return send(201, rows)
    }
    const found = db[table].filter(matches)
    if (req.method === 'PATCH') {
      found.forEach((row) => Object.assign(row, body))
      return send(200, found)
    }
    if (req.method === 'DELETE') {
      db[table] = db[table].filter((row) => !found.includes(row))
      return send(200, found)
    }
    for (const rule of (url.searchParams.get('order') ?? '').split(',').filter(Boolean).reverse()) {
      const [column, direction] = rule.split('.')
      found.sort((a, b) => (a[column] > b[column] ? 1 : a[column] < b[column] ? -1 : 0) * (direction === 'desc' ? -1 : 1))
    }
    const from = Number(url.searchParams.get('offset') ?? 0)
    const limit = Number(url.searchParams.get('limit') ?? 1000)
    const rows = found.slice(from, from + limit)
    if (req.headers.accept?.includes('vnd.pgrst.object')) return rows.length === 1 ? send(200, rows[0]) : send(406, { code: 'PGRST116', message: 'not one row' })
    send(200, rows, { 'content-range': `${from}-${from + rows.length}/${found.length}` })
  })
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve))
  return { url: `http://localhost:${server.address().port}`, db, calls, close: () => { server.closeAllConnections(); server.close() } }
}

// The login cookie @supabase/ssr expects for a site whose Supabase runs on localhost.
export function sessionCookie(user) {
  const part = (v) => Buffer.from(JSON.stringify(v)).toString('base64url')
  const expires = Math.floor(Date.now() / 1000) + 3600
  const token = [part({ alg: 'HS256', typ: 'JWT' }), part({ sub: user.id, exp: expires, aal: 'aal1', amr: [{ method: 'otp', timestamp: expires - 3600 }] }), 'c2lnbmF0dXJl'].join('.')
  const session = { access_token: token, refresh_token: 'refresh', token_type: 'bearer', expires_in: 3600, expires_at: expires, user }
  return { name: 'sb-localhost-auth-token', value: `base64-${part(session)}` }
}
