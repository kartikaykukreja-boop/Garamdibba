'use client'

import { useFormStatus } from 'react-dom'

// A form button that reacts the moment it's tapped and can't be sent twice.
// The label stays the same so the button never changes size.
export default function SubmitButton({ children, className = '' }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className={`${className} ${pending ? 'is-pending' : ''}`.trim()} disabled={pending} aria-busy={pending || undefined}>
      {children}
    </button>
  )
}
