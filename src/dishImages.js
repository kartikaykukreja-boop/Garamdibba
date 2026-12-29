// Photo for a dish in the order flow. Safe to import in client components.
import { bowlImages, photos } from './images.js'

export const menuImages = {
  north_indian: photos.everydayDabba.src,
  protein_bowl: bowlImages['paneer-lababdar'],
}

// dish comes from catalog.dishFor(): { name, bowlSlug? }
export function dishImage(menu, dish) {
  if (menu === 'protein_bowl') return bowlImages[dish?.bowlSlug] ?? menuImages.protein_bowl
  if (/paratha/i.test(dish?.name ?? '')) return photos.alooParatha.src
  if (/rajma/i.test(dish?.name ?? '')) return photos.rajmaChawal.src
  return menuImages.north_indian
}
