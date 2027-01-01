// Photo for a dish in the order flow. Safe to import in client components.
import { bowlImages, photos } from './images.js'

export const menuImages = {
  north_indian: photos.everydayDabba.src,
  protein_bowl: bowlImages['paneer-lababdar'],
}

// Use a matching photo in dated menus, where a generic photo could imply a different dish.
export function datedDishImage(menu, dish) {
  if (menu === 'protein_bowl') return bowlImages[dish?.bowlSlug] ?? null
  if (/paratha/i.test(dish?.name ?? '')) return photos.alooParatha.src
  if (/rajma/i.test(dish?.name ?? '')) return photos.rajmaChawal.src
  if (dish?.name === 'Pav Bhaji') return photos.dinnerPavBhaji.src
  return null
}

export function dishImage(menu, dish) {
  return datedDishImage(menu, dish) ?? menuImages[menu]
}
