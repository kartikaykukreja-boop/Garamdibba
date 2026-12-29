import data from '../public/gd-nutrition-data.json' with { type: 'json' }

export const nutritionData = data

export function bowlProteinRange() {
  const values = data.bowls.map(({ nutrition }) => nutrition.protein)
  return [Math.min(...values), Math.max(...values)]
}

export function nutritionSummary(nutrition) {
  if (!nutrition) return ''
  return `~${nutrition.kcal} kcal · ~${nutrition.protein} g protein (approx.)`
}

export function approximatePortion(portion) {
  return portion.replace(/(?<![~\d])\d+(?=\s*g\b)/g, (grams) => `~${grams}`)
}
