'use client'

// Last resort: the site layout itself crashed, so this page brings its own html and styles.
export default function GlobalError({ error, retry }) {
  return (
    <html lang="en-IN">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '15vh 24px' }}>
        <title>Something went wrong | Garam Dibba</title>
        <h1>Something went wrong</h1>
        <p>Please try again in a minute.</p>
        {error?.digest && <p>Reference: {error.digest}</p>}
        <button type="button" onClick={() => retry()}>Try again</button>
      </body>
    </html>
  )
}
