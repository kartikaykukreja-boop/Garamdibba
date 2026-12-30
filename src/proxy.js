import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookieOptions } from './lib/supabase/cookieOptions.js'

// Signed-out visitors are sent to sign in from here, before the page starts streaming its
// skeleton. The pages and server actions still check the session and role themselves.
const SIGNED_IN_ONLY = /^\/(orders|account|company|rider|admin)(\/|$)/

// Keeps the Supabase login session fresh on account pages.
// Marketing pages are not matched, so they stay fully static.
export async function proxy(request) {
  let response = NextResponse.next({ request })
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return response

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions,
      global: { fetch: (url, init = {}) => fetch(url, { ...init, signal: AbortSignal.timeout(8000) }) },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
          Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value))
        },
      },
    },
  )

  // Refreshes an expired access token. Do not remove.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Only page views: a server action (POST) reports an expired session in its own reply.
  if (!user && request.method === 'GET' && SIGNED_IN_ONLY.test(request.nextUrl.pathname)) {
    const login = new URL('/login', request.url)
    login.searchParams.set('next', request.nextUrl.pathname)
    const redirect = NextResponse.redirect(login)
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
    return redirect
  }
  return response
}

export const config = {
  matcher: [
    '/login',
    '/auth/:path*',
    '/order/:path*',
    '/orders/:path*',
    '/account/:path*',
    '/company/:path*',
    '/rider/:path*',
    '/admin/:path*',
  ],
}
