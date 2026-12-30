import { ViewTransition } from 'react'

// A short cross-fade when moving between pages. A template re-mounts on navigation, so
// refreshing data inside a page (rider updates, admin saves) doesn't trigger it.
export default function Template({ children }) {
  return <ViewTransition enter="page" exit="page" default="none">{children}</ViewTransition>
}
