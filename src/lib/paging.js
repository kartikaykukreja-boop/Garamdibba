// "Newer / Older" paging. One extra row is fetched to know whether an older page exists,
// which is much cheaper than counting the whole table on every view.
const MAX_PAGE = 1000

export function pageRange(value, size) {
  const n = Number.parseInt(value, 10)
  const page = Number.isInteger(n) && n > 0 ? Math.min(n, MAX_PAGE) : 1
  const from = (page - 1) * size
  return { page, from, to: from + size }
}

export function pageRows(rows, size) {
  const list = rows ?? []
  return { rows: list.slice(0, size), hasMore: list.length > size }
}
