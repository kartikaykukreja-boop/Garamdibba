'use client'

import Link from 'next/link'

export default function ErrorPage({ error, reset }) {
  return (
    <main className="app-page">
      <div className="shell">
        <div className="app-card app-empty">
          <h1 className="app-title">This page didn’t load</h1>
          <p className="app-muted">The problem is on our side. Orders and payments you’ve already made are safe.</p>
          <div className="app-actions">
            <button type="button" className="button" onClick={reset}>Try again</button>
            <Link className="button button-outline" href="/contact">Contact us</Link>
          </div>
          {error?.digest && <p className="app-hint">Reference for support: {error.digest}</p>}
        </div>
      </div>
    </main>
  )
}
