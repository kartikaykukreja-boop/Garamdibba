// Everything the nutrition page works out from the data file. No nutrition figure is written here:
// when the menu or portions change, replace public/gd-nutrition-data.json and nothing else.
import { currentMenuWeek } from './menuWeek.js'
import { nutritionData as data } from './nutritionData.js'
import { SITE_URL } from './siteData.js'

export const DAY_NAMES = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday',
}
export const weekName = (week) => `Week ${week.slice(1)}`

const IST_OFFSET = 5.5 * 60 * 60 * 1000
const LUNCH_CUTOFF_MINUTES = 12 * 60 + 15

// The meal to show first in Dehradun right now, as "meal|week|day|dinner has started".
// After the lunch cut-off that is dinner, once dinner has launched. Sunday has no day and shows the coming week.
export function todayKey(now = Date.now()) {
  const ist = new Date(now + IST_OFFSET)
  const day = ist.toUTCString().slice(0, 3)
  const isMenuDay = data.menuCycle.days.includes(day)
  const dinnerStarted = ist.toISOString().slice(0, 10) >= data.menuCycle.dinnerStarts
  const afterLunch = ist.getUTCHours() * 60 + ist.getUTCMinutes() > LUNCH_CUTOFF_MINUTES
  const meal = dinnerStarted && isMenuDay && afterLunch ? 'dinner' : 'lunch'
  return [meal, `W${currentMenuWeek(now).slice(-1)}`, isMenuDay ? day : '', dinnerStarted ? 'yes' : ''].join('|')
}

export const averageKcal = (boxes) =>
  Math.round(boxes.reduce((sum, box) => sum + box.nutrition.kcal, 0) / boxes.length / 5) * 5

export function boxNutritionForDate(meal, date) {
  if (!date || (meal === 'dinner' && date < data.menuCycle.dinnerStarts)) return null
  const timestamp = Date.parse(date)
  if (!Number.isFinite(timestamp)) return null
  const day = new Date(timestamp).toUTCString().slice(0, 3)
  const week = `W${currentMenuWeek(timestamp).slice(-1)}`
  return data.boxes[meal]?.find((box) => box.week === week && box.day === day)?.nutrition ?? null
}

// Share of energy from each nutrient, in percent.
export function calorieSplit({ protein, carbs, fat }) {
  const energy = { protein: protein * 4, carbs: carbs * 4, fat: fat * 9 }
  const total = energy.protein + energy.carbs + energy.fat
  return Object.entries(energy).map(([key, value]) => ({ key, percent: (value / total) * 100 }))
}

const menuItem = (name, n) => ({
  '@type': 'MenuItem',
  name,
  description: 'Nutrition values are estimates.',
  suitableForDiet: 'https://schema.org/VegetarianDiet',
  nutrition: {
    '@type': 'NutritionInformation',
    calories: `${n.kcal} kcal`,
    proteinContent: `${n.protein} g`,
    carbohydrateContent: `${n.carbs} g`,
    fatContent: `${n.fat} g`,
    fiberContent: `${n.fibre} g`,
  },
})
const boxSection = (name, meal) => ({
  '@type': 'MenuSection',
  name,
  hasMenuItem: data.boxes[meal].map((box) =>
    menuItem(`${box.title} (${name}, ${weekName(box.week)} ${DAY_NAMES[box.day]})`, box.nutrition)),
})

// No prices here: they live on /meal-plans.
export const nutritionSchema = {
  '@context': 'https://schema.org',
  '@type': 'Menu',
  '@id': `${SITE_URL}/nutrition#menu`,
  name: 'Garam Dibba nutrition',
  url: `${SITE_URL}/nutrition`,
  hasMenuSection: [
    boxSection('Lunch', 'lunch'),
    boxSection('Dinner', 'dinner'),
    {
      '@type': 'MenuSection',
      name: 'Protein Bowls',
      hasMenuItem: data.bowls.map((bowl) => menuItem(bowl.name, bowl.nutrition)),
    },
  ],
}
