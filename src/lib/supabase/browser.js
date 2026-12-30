'use client'

import { createBrowserClient } from '@supabase/ssr'
import { cookieOptions } from './cookieOptions.js'

let client

export function getBrowserClient() {
  client ??= createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { cookieOptions },
  )
  return client
}
