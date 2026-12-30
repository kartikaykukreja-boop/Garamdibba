import Link from 'next/link'

// href(page) builds the link for a page number. Hidden when everything fits on one page.
export default function Pagination({ page, hasMore, href, label }) {
  if (page === 1 && !hasMore) return null
  return (
    <nav className="pager" aria-label={label}>
      {page > 1 ? <Link className="button button-small button-cream" href={href(page - 1)}>Newer</Link> : <span />}
      <span className="app-muted">Page {page}</span>
      {hasMore ? <Link className="button button-small button-cream" href={href(page + 1)}>Older</Link> : <span />}
    </nav>
  )
}
