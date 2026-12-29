// Who is signed in, and what are they allowed to see? Server-only.
//
// Roles live in public.profiles.role and can only be changed by the server (service key):
// there is no RLS policy that lets a browser update profiles, and no form field maps to it.
// Kitchen admin access requires a recent OTP session and a confirmed email.
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createAdminClient, createClient, supabaseConfigured } from './supabase/server.js'
import { EVENTS, logEvent } from './securityLog.js'
import { isAdminEmail } from './adminEmails.js'

// Admins sign in again after this window.
const ADMIN_SESSION_SECONDS = 12 * 60 * 60

/**
 * Returns { user, profile, isAdmin } or null.
 * profile.company is joined in when present.
 */
export async function getSession() {
  await connection() // always per-request, never prerendered
  if (!supabaseConfigured()) return null
  const supabase = await createClient()
  // getUser() asks Supabase Auth to validate the token; never trust cookie contents alone.
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const admin = createAdminClient()
  let { data: profile } = await admin
    .from('profiles')
    .select('*, company:companies(*)')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile) {
    // Users created before the schema was installed have no profile yet.
    await admin.from('profiles').upsert({ id: user.id, email: user.email })
    profile = { id: user.id, email: user.email, role: 'customer', company: null }
  }

  // Trusted provisioning: @garamdibba.com emails (and any in ADMIN_EMAILS) become admins once
  // they have signed in with a confirmed email.
  if (
    profile.role !== 'admin' &&
    user.email &&
    user.email_confirmed_at &&
    isAdminEmail(user.email)
  ) {
    const { error } = await admin.from('profiles').update({ role: 'admin' }).eq('id', user.id)
    if (!error) {
      profile.role = 'admin'
      await logEvent(EVENTS.ADMIN_PROMOTED, { userId: user.id })
    }
  }

  let isAdmin = false
  if (profile.role === 'admin' && user.email && user.email_confirmed_at) {
    const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    const methods = data?.currentAuthenticationMethods ?? []
    const signedInAfter = Date.now() / 1000 - ADMIN_SESSION_SECONDS
    isAdmin = !methods.some(({ method }) => method === 'password') &&
      methods.some(({ method, timestamp }) => method === 'otp' && timestamp > signedInAfter)
  }

  return { user, profile, isAdmin }
}

export async function requireSession(nextPath = '/account') {
  await connection()
  if (!supabaseConfigured()) redirect('/setup-needed')
  const session = await getSession()
  if (!session) redirect(`/login?next=${encodeURIComponent(nextPath)}`)
  return session
}

export function adminSignInPath(nextPath) {
  return `/login?reauth=1&next=${encodeURIComponent(nextPath)}`
}

// Deny by default: the page renders only for the listed roles.
export async function requireRole(roles, nextPath) {
  const session = await requireSession(nextPath)
  const { role } = session.profile
  if (!roles.includes(role)) {
    await logEvent(EVENTS.ADMIN_DENIED, { userId: session.user.id, detail: { path: nextPath } })
    redirect('/account?denied=1')
  }
  if (role === 'admin' && !session.isAdmin) redirect(adminSignInPath(nextPath))
  return session
}

export async function requireHr(nextPath = '/company') {
  const session = await requireSession(nextPath)
  const { profile } = session
  if (!profile.company_id || profile.company_role !== 'hr') redirect('/account?denied=1')
  return session
}

// For server actions: same checks, but return null instead of redirecting.
export async function actionSession() {
  try {
    return await getSession()
  } catch (error) {
    console.error('actionSession failed', error)
    return null
  }
}
