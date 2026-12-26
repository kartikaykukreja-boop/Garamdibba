'use client'

import { useEffect } from 'react'

// Shown when a page crashes. Never show error.message here: only the reference code,
// which matches the full error in the Vercel logs.
export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error('Page error', error?.digest ?? 'client')
  }, [error])

  return (
    <main>
      <section className="not-found shell">
        <p className="eyebrow">500</p>
        <h1>Something went wrong</h1>
        <p>It’s our side, not yours. Please try again, or order on WhatsApp.</p>
        {error?.digest && <p>Reference: {error.digest}</p>}
        <div className="hero-actions">
          <button type="button" className="button" onClick={() => retry()}>Try again</button>
        </div>
      </section>
    </main>
  )
}
