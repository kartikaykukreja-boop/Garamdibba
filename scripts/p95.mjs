// How slow is the site for the unluckiest 5% of visits? Averages hide them; p95 doesn't.
// Usage: BASE_URL=https://<preview-url> node scripts/p95.mjs
// Sends 60 polite requests per page, 6 at a time, from this computer: use it to compare
// before and after a change. Real visitors' p95 is in Vercel → Observability.
const BASE = process.env.BASE_URL || 'http://localhost:3000'
const REQUESTS = Number(process.env.REQUESTS || 60)
const BUDGET_MS = Number(process.env.P95_BUDGET_MS || 800)
const PATHS = (process.env.PATHS || '/,/menu,/meal-plans,/order,/api/health').split(',')
const AT_ONCE = 6

const percentile = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)]
let over = false

console.log(`${BASE}, ${REQUESTS} requests per page, p95 budget ${BUDGET_MS} ms`)
for (const path of PATHS) {
  const times = []
  let errors = 0
  let left = REQUESTS
  await fetch(BASE + path).then((r) => r.arrayBuffer()).catch(() => {}) // warm up
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (left-- > 0) {
        const started = performance.now()
        try {
          const res = await fetch(BASE + path, { signal: AbortSignal.timeout(10000) })
          await res.arrayBuffer()
          if (res.status >= 400) errors += 1
        } catch {
          errors += 1
        }
        times.push(performance.now() - started)
      }
    }),
  )
  times.sort((a, b) => a - b)
  const p95 = percentile(times, 95)
  const bad = p95 > BUDGET_MS || errors > 0
  over ||= bad
  console.log(`${bad ? 'SLOW' : 'ok  '} ${path.padEnd(14)} p50 ${percentile(times, 50).toFixed(0).padStart(5)} ms   p95 ${p95.toFixed(0).padStart(5)} ms   max ${times.at(-1).toFixed(0).padStart(5)} ms   errors ${errors}`)
}
process.exit(over ? 1 : 0)
