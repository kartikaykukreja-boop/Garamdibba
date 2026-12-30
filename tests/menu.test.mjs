import test from 'node:test'
import assert from 'node:assert/strict'
import { bowlAllergens, dishFor } from '../src/lib/catalog.js'
import { currentMenuWeek } from '../src/menuWeek.js'
import { bowls, northIndianMenu, proteinBowlRotation } from '../src/siteData.js'

test('the website and the order flow agree on the current menu week', () => {
  for (const date of ['2026-12-14', '2026-12-21', '2026-12-25', '2027-01-04', '2027-03-15']) {
    const week = currentMenuWeek(new Date(`${date}T12:00:00+05:30`))
    const day = new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })
    assert.equal(dishFor('north_indian', date).name, northIndianMenu[week].find((d) => d.day === day).main)
  }
})

test('every rotation bowl exists and paneer bowls carry a dairy tag', () => {
  for (const { bowl } of proteinBowlRotation) assert.ok(bowls.some((b) => b.name === bowl), bowl)
  for (const { slug } of bowls.filter((b) => b.slug !== 'pindi-chole')) assert.ok(bowlAllergens(slug).includes('dairy'), slug)
})
