import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { fetchWithTimeout } from '../resilience.js'
import { cookieOptions } from './cookieOptions.js'

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

// A stuck database call fails after 10 s instead of holding the page open. Photo uploads use the same limit.
const limitedFetch = fetchWithTimeout(10000)

export function supabaseConfigured() {
  return Boolean(URL && PUBLISHABLE_KEY && process.env.SUPABASE_SECRET_KEY)
}

// Acts as the signed-in visitor (reads their session cookie). Create one per request.
export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(URL, PUBLISHABLE_KEY, {
    cookieOptions,
    global: { fetch: limitedFetch },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Called from a Server Component, where cookies are read-only. The proxy refreshes the session instead.
        }
      },
    },
  })
}

// Full database access. Server-only: never import this from a 'use client' file.
// Every caller must check who the user is before reading or writing with it.
// It holds no visitor state, so one client is shared by all requests on this instance.
let adminClient
export function createAdminClient() {
  adminClient ??= createSupabaseClient(URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: limitedFetch },
  })
  return adminClient
}
