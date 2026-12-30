// Is a deployment working? Exits 1 if not. Used by .github/workflows/rollback.yml.
// Usage: BASE_URL=https://garamdibba.com EXPECT_RELEASE=<commit sha> node scripts/smoke.mjs
const BASE = process.env.BASE_URL || 'http://localhost:3000'
const release = process.env.EXPECT_RELEASE?.slice(0, 7)
const GIVE_UP_MS = Number(process.env.SMOKE_SECONDS || 75) * 1000
const PAGES = [['/', 'Garam Dibba'], ['/menu', 'Garam Dibba'], ['/login', 'Garam Dibba'], ['/order', 'Garam Dibba']]

const get = (path) => fetch(BASE + path, { signal: AbortSignal.timeout(10000), cache: 'no-store' })

async function problems() {
  const found = []
  const health = await get('/api/health').catch((e) => ({ status: e.name, json: async () => ({}) }))
  const body = await health.json().catch(() => ({}))
  if (health.status !== 200) found.push(`/api/health → ${health.status}`)
  if (release && health.status === 200 && body.release !== release) return { waiting: body.release, found }
  await Promise.all(
    PAGES.map(async ([path, text]) => {
      try {
        const res = await get(path)
        if (res.status !== 200) found.push(`${path} → ${res.status}`)
        else if (!(await res.text()).includes(text)) found.push(`${path} → page is missing its content`)
      } catch (error) {
        found.push(`${path} → ${error.name}`)
      }
    }),
  )
  return { found }
}

const start = Date.now()
for (;;) {
  const { waiting, found } = await problems()
  if (!found.length && waiting === undefined) {
    console.log(`${BASE} is healthy${release ? ` on ${release}` : ''}`)
    process.exit(0)
  }
  if (Date.now() - start > GIVE_UP_MS) {
    if (!found.length) {
      console.log(`${BASE} is healthy but serves ${waiting}, not ${release} (production may be pinned after a rollback).`)
      process.exit(0)
    }
    console.error(`${BASE} is not healthy:\n- ${found.join('\n- ')}`)
    process.exit(1)
  }
  await new Promise((resolve) => setTimeout(resolve, 5000))
}
