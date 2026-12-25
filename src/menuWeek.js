// The lunch and dinner menus both alternate Week 1, Week 2. Dinner launched on a Week 1 Monday.
const WEEK_ONE_MONDAY = Date.UTC(2026, 11, 14)
const DAY = 24 * 60 * 60 * 1000
const IST_OFFSET = 5.5 * 60 * 60 * 1000

// 'Week 1' or 'Week 2' in Dehradun right now. On Sunday (no delivery) it shows the coming week.
export function currentMenuWeek(now = Date.now()) {
  const days = Math.floor((now + IST_OFFSET - WEEK_ONE_MONDAY) / DAY) + 1
  const weeks = Math.floor(days / 7)
  return ((weeks % 2) + 2) % 2 === 0 ? 'Week 1' : 'Week 2'
}
