'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

const WAIT_MS = 350

// Searches once typing pauses, not on every letter. Without JavaScript, Enter still works.
export default function UserSearch({ initial }) {
  const router = useRouter()
  const [value, setValue] = useState(initial)
  const [pending, startTransition] = useTransition()
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  function search(text) {
    clearTimeout(timer.current)
    startTransition(() => router.replace(`/admin?tab=users&q=${encodeURIComponent(text.trim())}`, { scroll: false }))
  }

  return (
    <form
      method="get"
      className="app-inline-form"
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        search(value)
      }}
    >
      <input type="hidden" name="tab" value="users" />
      <input
        name="q"
        type="search"
        value={value}
        maxLength={60}
        autoComplete="off"
        placeholder="Search email, name or phone"
        aria-label="Search users"
        onChange={(event) => {
          const text = event.target.value
          setValue(text)
          clearTimeout(timer.current)
          // One letter matches almost everyone, so wait for two (or an emptied box).
          if (text.trim().length !== 1) timer.current = setTimeout(() => search(text), WAIT_MS)
        }}
      />
      <span className="app-muted search-status" role="status">{pending ? 'Searching…' : ''}</span>
    </form>
  )
}
