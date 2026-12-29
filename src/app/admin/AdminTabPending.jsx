'use client'

import { useLinkStatus } from 'next/link'

export default function AdminTabPending() {
  const { pending } = useLinkStatus()
  return pending ? <span role="status" className="tab-badge">Loading…</span> : null
}
