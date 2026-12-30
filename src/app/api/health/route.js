import { createAdminClient, supabaseConfigured } from '../../../lib/supabase/server.js'

// For uptime monitors and the check after each deployment (scripts/smoke.mjs).
// Says only whether the site and its database work, never why.
export const dynamic = 'force-dynamic'

const KEEP_MS = 5000 // repeated calls share one database check, so this can't be used to load the database
let last = { at: 0, check: null }

async function databaseWorks() {
  const { error } = await createAdminClient().from('closed_dates').select('date').limit(1)
  return !error
}

export async function GET() {
  const release = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null
  const reply = (status, database) => Response.json({ ok: status === 200, database, release }, { status, headers: { 'Cache-Control': 'no-store' } })
  if (!supabaseConfigured()) return reply(200, 'not_configured')
  if (Date.now() - last.at > KEEP_MS) last = { at: Date.now(), check: databaseWorks().catch(() => false) }
  return (await last.check) ? reply(200, 'ok') : reply(503, 'down')
}
