// Shared site content: contact details, menu, plans, FAQs and per-page SEO.

import { nutritionData } from './nutritionData.js'

export const SITE_URL = 'https://garamdibba.com'
export const WHATSAPP_NUMBER = '919690223377'
export const CONTACT_PHONE_DISPLAY = '+91 96902 23377'
export const CONTACT_PHONE_SHORT = '96902 23377'
export const CONTACT_EMAIL = 'udaikukreja@garamdibba.com'
export const PHONE_HREF = `tel:+${WHATSAPP_NUMBER}`
export const MENU_PDF = '/garam-dibba-menu-dec-2026.pdf'

export const ADDRESS = 'A7, IT Park, Sahastradhara Road, Dehradun'
export const KITCHEN_HOURS = 'Kitchen open Mon–Sat, 9 AM to 8:30 PM. Sunday closed.'
export const GOOGLE_PROFILE_URL = 'https://share.google/SDHqre1fZ4Xvb0EVj'
export const GOOGLE_REVIEW_URL = 'https://g.page/r/CVpEGzxIyJxEEAI/review'
// Update the count by hand when it grows.
export const GOOGLE_RATING = '5.0 ★ on Google · 20+ reviews'
export const SOCIAL_LINKS = {
  instagram: 'https://instagram.com/garamdibba',
  facebook: 'https://facebook.com/1459054493957004',
  youtube: 'https://youtube.com/channel/UC4R8Vq1MxfYQN5zf_HuJS8w',
  linkedin: 'https://linkedin.com/in/garamdibba',
}

// The WhatsApp auto-reply fires on "MENU", so every message must start with it.
// Plan cards add the plan name, e.g. whatsappHref('Weekly Lunch Plan').
export function whatsappHref(planName) {
  const text = planName ? `MENU - ${planName}` : 'MENU'
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
}

export const DELIVERY_AREAS = [
  'IT Park', 'Sahastradhara Road', 'Govind Vihar', 'Aman Vihar', 'Danda Lakhond', 'Danda Dhoran',
  'Kulhan', 'Chironwali', 'Jakhan', 'Doon Vihar', 'Rajpur Road (Jakhan to Pacific Mall)', 'Canal Road',
  'Gujrada Mansingh', 'Mayur Vihar', 'Ladpur', 'Ring Road',
]
export const DELIVERY_AREA_TEXT =
  `We deliver within about 4 km of our kitchen at IT Park, Sahastradhara Road: ${DELIVERY_AREAS.slice(0, -1).join(', ')} and ${DELIVERY_AREAS.at(-1)}.`

export const DELIVERY_FACTS = [
  'We deliver Monday to Saturday around IT Park and Sahastradhara Road.',
  'Lunch: order by 12:30 PM. Dinner: order by 7 PM, delivered by 8 PM.',
  'Free delivery up to 3 km. ₹10–20 from 3 to 5 km. Up to 7 km for orders of 10 or more tiffins.',
]

export const rupees = (amount) => `₹${amount.toLocaleString('en-IN')}`

// ---------- Prices ----------
// The only place prices are written. Totals, savings, "from" prices, FAQs, page
// descriptions and schema are all worked out from these numbers.
const LUNCH_PER_BOX = { '1-day': 185, '3-day': 155, '1-week': 145, '2-week': 140, '4-week': 130 }
const DINNER_PER_BOX = { '1-day': 195, '3-day': 165, '1-week': 155, '2-week': 150, '4-week': 140 }
const BOWL_PER_BOWL = { '1-day': 180, '3-day': 160, '1-week': 145, '2-week': 135 }

const BOXES = { '1-day': 1, '3-day': 3, '1-week': 6, '2-week': 12, '4-week': 24 }
const SHORT = { '1-day': '1-Day', '3-day': '3-Day', '1-week': '1-Week', '2-week': '2-Week', '4-week': '4-Week' }

// `term` is the plan length used for tracking; `whatsapp` is the plan name in the WhatsApp message.
const buildPlans = (perBox, { prefix = '', meal, label, best, notes, weekly = '1-Week' }) =>
  Object.entries(perBox).map(([term, price]) => ({
    id: `${prefix}${term}`,
    term,
    meal,
    name: `${SHORT[term]} Plan`,
    short: SHORT[term],
    price,
    boxes: BOXES[term],
    total: price * BOXES[term],
    note: notes[term],
    whatsapp: `${term === '1-week' ? weekly : SHORT[term]} ${label} Plan`,
    ...(term === best && { best: true }),
  }))

export const plans = buildPlans(LUNCH_PER_BOX, {
  meal: 'lunch',
  label: 'Lunch',
  weekly: 'Weekly',
  best: '4-week',
  notes: {
    '1-day': 'Need a meal for today? Start here.',
    '3-day': 'Try a few different meals.',
    '1-week': 'Six boxes, Monday to Saturday.',
    '2-week': 'Planning a little further ahead.',
    '4-week': 'A longer-term tiffin routine.',
  },
})

export const dinnerPlans = buildPlans(DINNER_PER_BOX, {
  prefix: 'dinner-',
  meal: 'dinner',
  label: 'Dinner',
  weekly: 'Weekly',
  best: '4-week',
  notes: {
    '1-day': 'Dinner for tonight, sorted.',
    '3-day': 'Three evenings off from cooking.',
    '1-week': 'Six dinners, Monday to Saturday.',
    '2-week': 'The full two-week dinner menu.',
    '4-week': 'Dinner handled for the month.',
  },
})

export const proteinBowlPlans = buildPlans(BOWL_PER_BOWL, {
  prefix: 'bowl-',
  meal: 'bowl',
  label: 'Protein Bowl',
  best: '2-week',
  notes: {
    '1-day': 'One protein bowl.',
    '3-day': 'Three bowls across three delivery days.',
    '1-week': 'Six bowls, Monday to Saturday.',
    '2-week': 'Twelve bowls across two weeks.',
  },
})

// Combo = lunch + dinner, with every box at that plan's lunch price.
const COMBO_NAMES = { '1-day': 'Daily', '3-day': '3-Day', '1-week': 'Weekly', '2-week': '2-Week', '4-week': '4-Week' }
export const comboPlans = plans.map((lunch, index) => {
  const total = lunch.total * 2
  return {
    id: `combo-${lunch.term}`,
    term: lunch.term,
    meal: 'combo',
    name: `${COMBO_NAMES[lunch.term]} Combo`,
    short: COMBO_NAMES[lunch.term],
    price: lunch.price,
    boxes: lunch.boxes * 2,
    total,
    saving: lunch.total + dinnerPlans[index].total - total,
    note: `${lunch.boxes} lunch + ${lunch.boxes} dinner`,
    whatsapp: `${COMBO_NAMES[lunch.term]} Combo Plan`,
    ...(lunch.best && { best: true }),
  }
})

const planFor = (list, term) => list.find((plan) => plan.term === term)
const lowest = (list) => Math.min(...list.map((plan) => plan.price))
const highest = (list) => Math.max(...list.map((plan) => plan.price))

export const FROM = { lunch: lowest(plans), dinner: lowest(dinnerPlans), bowl: lowest(proteinBowlPlans) }
export const weeklyCombo = planFor(comboPlans, '1-week')
export const priceOf = {
  daily: { lunch: planFor(plans, '1-day').price, dinner: planFor(dinnerPlans, '1-day').price },
  weekly: { lunch: planFor(plans, '1-week').price, dinner: planFor(dinnerPlans, '1-week').price },
  monthly: { lunch: planFor(plans, '4-week').price, dinner: planFor(dinnerPlans, '4-week').price },
}

// Weekly rotation order, Monday to Saturday, then the bowl that is only made on request.
export const bowls = [
  {
    slug: 'tandoori-malai-paneer',
    nutritionId: 'bowl-tm',
    name: 'Tandoori Malai Paneer Bowl',
    style: 'Indian favourite',
    blurb: 'Char-grilled paneer with a creamy, mildly spiced sauce, mushrooms and greens.',
    alt: 'Tandoori Malai Paneer bowl with grilled paneer, creamy sauce, mushrooms, broccoli and rice.',
    image: '/images/garam-dibba-tandoori-malai-paneer-protein-bowl.webp',
  },
  {
    slug: 'pindi-chole',
    nutritionId: 'bowl-pc',
    name: 'Pindi Chole Bowl',
    style: 'Indian favourite',
    blurb: 'Deep, robustly spiced chickpeas with rice, pickled onion and ginger.',
    alt: 'Pindi Chole bowl with spiced chickpeas, rice, pickled onion and ginger, a vegetarian protein meal.',
    image: '/images/garam-dibba-pindi-chole-protein-bowl.webp',
  },
  {
    slug: 'paneer-lababdar',
    nutritionId: 'bowl-pl',
    name: 'Paneer Lababdar Bowl',
    style: 'Indian favourite',
    blurb: 'Soft paneer in a rich, chunky onion-tomato gravy, served with rice.',
    alt: 'Paneer Lababdar bowl with paneer in a rich onion-tomato gravy beside steamed rice.',
    image: '/images/garam-dibba-paneer-lababdar-protein-bowl.webp',
  },
  {
    slug: 'tex-mex',
    nutritionId: 'bowl-tx',
    name: 'Tex-Mex Bowl',
    style: 'Modern flavours',
    blurb: 'Spiced paneer with peppers, black beans and corn, finished with a creamy drizzle.',
    alt: 'Tex-Mex bowl with spiced paneer, peppers, black beans, corn and a creamy drizzle.',
    image: '/images/garam-dibba-tex-mex-paneer-protein-bowl.webp',
  },
  {
    slug: 'pesto-paneer',
    nutritionId: 'bowl-pp',
    name: 'Pesto Paneer Bowl',
    style: 'Modern flavours',
    blurb: 'Paneer coated in a fresh, herby pesto, served over rice.',
    alt: 'Pesto Paneer bowl with herby pesto-coated paneer and basil over rice.',
    image: '/images/garam-dibba-pesto-paneer-protein-bowl.webp',
  },
  {
    slug: 'hot-and-sour-paneer',
    nutritionId: 'bowl-hs',
    name: 'Hot & Sour Paneer Bowl',
    style: 'Modern flavours',
    blurb: 'Paneer and vegetables in a bold hot-and-sour sauce, served with rice.',
    alt: 'Hot and Sour Paneer protein bowl with rice and veggies by Garam Dibba.',
    image: '/images/garam-dibba-hot-and-sour-paneer-protein-bowl.webp',
  },
  {
    slug: 'paneer-pasanda',
    name: 'Paneer Pasanda Bowl',
    style: 'Indian favourite',
    blurb: 'Paneer in a rich, creamy onion-tomato gravy, served with fragrant rice and pickled onion.',
    alt: 'Paneer Pasanda bowl with paneer in a creamy gravy, rice and pickled onion, available on request.',
    image: '/images/garam-dibba-paneer-pasanda-bowl.webp',
    onRequest: true,
  },
].map(({ nutritionId, ...bowl }, index) => ({
  ...bowl,
  number: `0${index + 1}`,
  nutrition: nutritionData.bowls.find(({ id }) => id === nutritionId)?.nutrition,
}))

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const proteinBowlRotation = bowls
  .filter((bowl) => !bowl.onRequest)
  .map((bowl, index) => ({ day: DAYS[index], bowl: bowl.name }))

export const bowlNames = bowls.map((bowl) => bowl.name)

export const northIndianMenu = {
  'Week 1': [
    { day: 'Monday', main: 'Dal Tadka', veg: 'Seasonal Veg', sides: 'Curd · Rice · 3 Rotis · Salad' },
    { day: 'Tuesday', main: 'Chole', veg: 'Seasonal Veg', sides: 'Curd · Rice · 3 Rotis · Salad' },
    { day: 'Wednesday', main: 'Rajma', veg: 'Seasonal Veg', sides: 'Curd · Rice · 3 Rotis · Salad' },
    { day: 'Thursday', main: 'Kadhi + Dal', veg: 'Seasonal Veg', sides: 'Curd · Rice · 3 Rotis · Salad' },
    { day: 'Friday', main: 'Makhani Dal + Paneer', veg: 'Seasonal Veg', sides: 'Curd · Rice · 3 Rotis · Salad', special: true },
    { day: 'Saturday', main: 'Black Chana', veg: 'Seasonal Veg', sides: 'Curd · Rice · 3 Rotis · Salad' },
  ],
  'Week 2': [
    { day: 'Monday', main: 'Dal Tadka', veg: 'Seasonal Veg', sides: 'Curd · Rice · 3 Rotis · Salad' },
    { day: 'Tuesday', main: 'Bhindi', veg: 'Seasonal Veg', sides: '3 Rotis · Raita · Salad' },
    { day: 'Wednesday', main: 'Veg Pulao', veg: 'Light Seasonal Dry Sabzi', sides: 'Raita · Salad' },
    { day: 'Thursday', main: 'Aloo Paratha', veg: 'Light Seasonal Dry Sabzi', sides: 'Dahi · Chutney · Salad' },
    { day: 'Friday', main: 'Makhani Dal + Paneer', veg: 'Seasonal Veg', sides: 'Curd · Rice · 3 Rotis · Salad', special: true },
    { day: 'Saturday', main: 'Pav Bhaji', veg: 'Butter Pav', sides: 'Onion · Lemon · Salad' },
  ],
}

const dinnerWeek = (mains) =>
  mains.map((main, index) => ({ day: DAYS[index], main, sides: 'Rice · 3 Rotis · Curd · Salad' }))

export const LUNCH_WEEK_NOTES = {
  'Week 1': 'Dal, chole, rajma & more',
  'Week 2': 'Bhindi, pulao, paratha, pav bhaji & more',
}
export const DINNER_WEEK_NOTES = {
  'Week 1': 'Dal palak, veg kofta & more',
  'Week 2': 'Dum aloo, matar paneer & more',
}

export const dinnerMenu = {
  'Week 1': dinnerWeek([
    'Dal Palak · Aloo Gobi',
    'Masoor Dal · Gajar Matar',
    'Moong Dal · Veg Kofta',
    'Lobia Masala · Patta Gobhi Matar',
    'Chana Dal · Aloo Methi',
    'Soya Chunk Curry · Kaddu',
  ]),
  'Week 2': dinnerWeek([
    'Sabut Masoor · Mix Veg',
    'Panchmel Dal · Dum Aloo',
    'Dal Fry · Matar Paneer',
    'Dhaba Dal · Baingan Bharta',
    'Sabut Moong · Arbi Masala',
    'Kala Chana Masala · Aloo Sabzi',
  ]),
}

const costAnswer = (lead) =>
  `${lead} Combo plans give you dinner at the lunch price, e.g. ${rupees(weeklyCombo.total)} a week for ${weeklyCombo.boxes} boxes.`

const faq = {
  tiffinCost: {
    q: 'How much does a tiffin cost?',
    a: costAnswer(`Lunch is ₹${lowest(plans)}–₹${highest(plans)} a box and dinner ₹${lowest(dinnerPlans)}–₹${highest(dinnerPlans)}, depending on plan length.`),
  },
  brandCost: {
    q: 'How much does Garam Dibba cost?',
    a: costAnswer(`Lunch plans run from ₹${lowest(plans)} to ₹${highest(plans)} a box and dinner from ₹${lowest(dinnerPlans)} to ₹${highest(dinnerPlans)}, depending on plan length.`),
  },
  daily: {
    q: 'Do you offer daily tiffin?',
    a: `Yes. Order a single lunch (₹${priceOf.daily.lunch}) or dinner (₹${priceOf.daily.dinner}), or pick a longer plan for a lower price per box. We deliver Monday to Saturday.`,
  },
  cutOffs: {
    q: 'What are the order cut-off times?',
    a: 'Order lunch by 12:30 PM and dinner by 7 PM. Orders after that go to the next delivery day.',
  },
  where: {
    q: 'Where do you deliver?',
    a: `Around IT Park and Sahastradhara Road. Free up to 3 km, ₹10–20 from 3 to 5 km, and up to 7 km for orders of 10 or more tiffins. ${DELIVERY_AREA_TEXT}`,
  },
  box: {
    q: 'What comes in the box?',
    a: 'Dal, sabzi, rice, 3 rotis, curd and salad. The menu rotates over two weeks, and dinner has its own menu.',
  },
  sunday: { q: 'Do you deliver on Sunday?', a: 'No. We deliver Monday to Saturday.' },
  order: {
    q: 'How do I order?',
    a: `Message us on WhatsApp at ${CONTACT_PHONE_DISPLAY} or call. We confirm your order and delivery details there.`,
  },
  offers: {
    q: 'Do you have any offers?',
    a: 'Yes. Refer a friend and you both get 5% off. Order 10 or more of the same plan together and get 10% off.',
  },
}

export const homeFaqs = [faq.tiffinCost, faq.cutOffs, faq.where, faq.box, faq.sunday, faq.offers]
export const deliveryFaqs = [faq.tiffinCost, faq.cutOffs, faq.where, faq.box, faq.sunday, faq.order]
export const mealPlanFaqs = [faq.brandCost, faq.daily, faq.cutOffs, faq.offers, faq.order]
export const dinnerFaqs = [
  { q: 'What is the cut-off time for dinner?', a: 'Order by 7 PM. Orders after that go to the next delivery day.' },
  { q: 'When is dinner delivered?', a: 'By 8 PM, Monday to Saturday.' },
  {
    q: 'Is the dinner menu different from lunch?',
    a: 'Yes. Dinner has its own two-week menu, in the same full box: dal, sabzi, rice, 3 rotis, curd and salad.',
  },
  {
    q: 'Can I combine lunch and dinner?',
    a: `Yes. Our combo plans give you dinner at the lunch price, e.g. ${rupees(weeklyCombo.total)} a week for ${weeklyCombo.boxes} boxes.`,
  },
]
export const officeFaqs = [
  {
    q: 'Is there a discount for office orders?',
    a: 'Yes. Order 10 or more of the same plan together and get 10% off. One offer per order.',
  },
  faq.cutOffs,
  {
    q: 'How far do you deliver office lunches?',
    a: 'Free up to 3 km from our kitchen at IT Park and ₹10–20 from 3 to 5 km. For orders of 10 or more tiffins, we deliver up to 7 km.',
  },
  faq.box,
]
export const itParkFaqs = [faq.where, faq.cutOffs, faq.tiffinCost, faq.order]

export const dehradunFaqs = [
  {
    q: 'What is Garam Dibba?',
    a: 'Garam Dibba is a vegetarian tiffin and meal-delivery service in Dehradun offering homestyle lunch, dinner and protein bowls with flexible meal plans.',
  },
  {
    q: 'Is Garam Dibba vegetarian?',
    a: 'Yes. The current Garam Dibba menu is vegetarian.',
  },
  faq.brandCost,
  faq.daily,
  faq.cutOffs,
  faq.where,
  {
    q: 'What meals are available?',
    a: `The current menu includes ${bowlNames.slice(0, -1).join(', ')} and ${bowlNames.at(-1)}, alongside a two-week North Indian menu for lunch and dinner.`,
  },
  faq.order,
]

// Real Google reviews, shown with the names exactly as the customers write them.
export const googleReviews = [
  { name: 'Kiana T.', text: 'Since I am staying away from home, alone in a PG, this really made me feel so much better.' },
  { name: 'Ayush D.', text: 'Four weeks in, and the food has arrived on time every single time and the meals taste properly homemade, not like restaurant food.' },
  { name: 'Shreya S.', text: 'Reminded me of my mom’s home cooked meals. The food was delivered on time every day throughout my two week subscription.' },
  { name: 'Atharv', text: 'The food isn’t overly spicy or oily, which I really liked. Feels like proper ghar ka khana.' },
  { name: 'Ujjwal R.', text: 'The packaging was done perfectly, with no leakage of any kind, and the delivery was right on time.' },
  { name: 'Yash', text: 'Was a lil skeptical of it earlier, but the service really surprised me... the timings are reliable as well.' },
]

export const faqSchema = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
})

const imageObject = (path, width, height, caption) => ({
  '@type': 'ImageObject',
  contentUrl: `${SITE_URL}${path}`,
  url: `${SITE_URL}${path}`,
  width,
  height,
  caption,
  creditText: 'Garam Dibba',
  copyrightNotice: '© 2026 Garam Dibba',
})

export const businessSchema = {
  '@context': 'https://schema.org',
  '@type': 'FoodEstablishment',
  '@id': `${SITE_URL}/#business`,
  name: 'Garam Dibba',
  description:
    'Vegetarian tiffin and meal-delivery service in Dehradun offering a two-week North Indian menu for lunch and dinner, protein bowls and flexible meal plans.',
  url: SITE_URL,
  telephone: `+${WHATSAPP_NUMBER}`,
  email: CONTACT_EMAIL,
  image: [
    imageObject('/images/garam-dibba-veg-tiffin-dehradun-hero-desktop.webp', 1920, 1080, 'Home-style vegetarian lunch and dinner tiffin delivered in Dehradun'),
    imageObject('/images/garam-dibba-everyday-dabba-veg-thali-tiffin.webp', 2000, 1125, 'Everyday Dabba veg tiffin'),
    imageObject('/images/garam-dibba-tandoori-malai-paneer-protein-bowl.webp', 820, 820, 'Tandoori Malai Paneer Bowl'),
    imageObject('/images/garam-dibba-hot-and-sour-paneer-protein-bowl.webp', 2000, 1500, 'Hot & Sour Paneer Bowl'),
  ],
  servesCuisine: ['Indian', 'North Indian', 'Vegetarian'],
  priceRange: `₹${FROM.lunch}–₹${highest(dinnerPlans)} per box`,
  hasMenu: `${SITE_URL}/menu`,
  // Must match the Google Business Profile exactly.
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'A7, IT Park, Sahastradhara Road',
    addressLocality: 'Dehradun',
    addressRegion: 'Uttarakhand',
    postalCode: '248013',
    addressCountry: 'IN',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 30.365015, longitude: 78.088288 },
  areaServed: [
    { '@type': 'City', name: 'Dehradun' },
    { '@type': 'Place', name: 'IT Park, Dehradun' },
    { '@type': 'Place', name: 'Sahastradhara Road, Dehradun' },
  ],
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: DAYS,
    opens: '09:00',
    closes: '20:30',
  },
  // The Google link is the profile's permanent ID, because share.google short links can change.
  sameAs: ['https://www.google.com/search?kgmid=/g/11nw2w5t6f', ...Object.values(SOCIAL_LINKS)],
}

const menuItem = (name, description, price, image) => ({
  '@type': 'MenuItem',
  name,
  description,
  ...(image && { image: `${SITE_URL}${image}` }),
  suitableForDiet: 'https://schema.org/VegetarianDiet',
  offers: { '@type': 'Offer', price, priceCurrency: 'INR' },
})
const uniqueDishes = (menu) =>
  Object.values(menu).flat().filter((item, index, all) => all.findIndex(({ main }) => main === item.main) === index)

export const menuSchema = {
  '@context': 'https://schema.org',
  '@type': 'Menu',
  '@id': `${SITE_URL}/menu#menu`,
  name: 'Garam Dibba menu',
  url: `${SITE_URL}/menu`,
  hasMenuSection: [
    {
      '@type': 'MenuSection',
      name: 'Protein Bowls',
      hasMenuItem: bowls.map((bowl) => menuItem(bowl.name, bowl.blurb, planFor(proteinBowlPlans, '1-day').price, bowl.image)),
    },
    {
      '@type': 'MenuSection',
      name: 'North Indian Lunch',
      hasMenuItem: uniqueDishes(northIndianMenu).map((item) => menuItem(item.main, `${item.veg} · ${item.sides}`, priceOf.daily.lunch)),
    },
    {
      '@type': 'MenuSection',
      name: 'Dinner',
      hasMenuItem: uniqueDishes(dinnerMenu).map((item) => menuItem(item.main, item.sides, priceOf.daily.dinner)),
    },
  ],
}

const HERO_IMAGE = '/images/garam-dibba-veg-tiffin-dehradun-hero-desktop.webp'
const THALI_IMAGE = '/images/garam-dibba-everyday-dabba-veg-thali-tiffin.webp'
const DELIVERY_IMAGE = '/images/garam-dibba-tiffin-delivery-dehradun.webp'
const bowlPhotos = bowls.map((bowl) => bowl.image)

// Per-route <head> content and the main photos listed in the image sitemap. Keys are the router paths.
export const pageMeta = {
  '/': {
    title: 'Tiffin Service in Dehradun | Garam Dibba',
    description: `Vegetarian tiffin in Dehradun: homestyle North Indian lunch and dinner plus protein bowls, delivered Mon–Sat near IT Park. Plans from ₹${FROM.lunch} a box.`,
    images: [HERO_IMAGE, THALI_IMAGE, ...bowlPhotos],
  },
  '/menu': {
    title: 'Vegetarian Tiffin Menu in Dehradun | Garam Dibba',
    description:
      'Seven vegetarian protein bowls and a two-week North Indian menu for lunch and dinner, delivered Monday to Saturday in Dehradun.',
    images: [
      THALI_IMAGE,
      ...bowlPhotos,
      '/images/garam-dibba-rajma-chawal-lunch-tiffin.webp',
      '/images/garam-dibba-aloo-paratha-with-curd.webp',
    ],
  },
  '/dinner': {
    title: 'Dinner Tiffin Delivery in Dehradun | Garam Dibba',
    description: `Homestyle vegetarian dinner delivered by 8 PM near IT Park and Sahastradhara Road, Dehradun. Order by 7 PM. Plans from ₹${FROM.dinner} a box.`,
    images: ['/images/garam-dibba-dinner-pav-bhaji.webp', '/images/garam-dibba-dinner-paneer-bhurji-pav.webp'],
  },
  '/meal-plans': {
    title: 'Tiffin Plans & Prices in Dehradun | Garam Dibba',
    description: `Lunch plans from ₹${FROM.lunch} a box, dinner from ₹${FROM.dinner} and Lunch + Dinner combos with dinner at the lunch price. Vegetarian tiffin in Dehradun, Monday to Saturday.`,
    images: [THALI_IMAGE],
  },
  '/nutrition': {
    title: 'Nutrition in every Garam Dibba | Calories & protein per box',
    description:
      'Estimated calories, protein, carbs, fat and fibre for every Garam Dibba lunch box, dinner box and protein bowl in Dehradun. See the 2-week menu day by day.',
    images: [THALI_IMAGE],
  },
  '/tiffin-service-dehradun': {
    title: 'Tiffin Service in Dehradun | Vegetarian Meals & Delivery | Garam Dibba',
    description: `Looking for a tiffin service in Dehradun? Garam Dibba delivers vegetarian lunch and dinner, Monday to Saturday, with flexible plans from ₹${FROM.lunch} a box.`,
    images: ['/images/garam-dibba-paneer-lababdar-protein-bowl.webp'],
  },
  '/tiffin-delivery-dehradun': {
    title: 'Tiffin Delivery in Dehradun | Garam Dibba',
    description:
      'Vegetarian tiffin delivery in Dehradun, Monday to Saturday. See how Garam Dibba delivery works and check whether we deliver to your area.',
    images: [DELIVERY_IMAGE],
  },
  '/tiffin-near-it-park-dehradun': {
    title: 'Tiffin Near IT Park & Sahastradhara Road, Dehradun | Garam Dibba',
    description: `Homestyle veg tiffin cooked at IT Park, Dehradun and delivered around Sahastradhara Road, Monday to Saturday. Free delivery up to 3 km. Plans from ₹${FROM.lunch} a box.`,
    images: [THALI_IMAGE],
  },
  '/office-lunch-delivery-dehradun': {
    title: 'Office Lunch Delivery in Dehradun | Garam Dibba',
    description: `Veg office lunch delivery in Dehradun from our IT Park kitchen. Order by 12:30 PM, plans from ₹${FROM.lunch} a box, and 10% off when 10 or more order the same plan.`,
    images: [DELIVERY_IMAGE],
  },
  '/vegetarian-tiffin-dehradun': {
    title: 'Vegetarian Tiffin Service in Dehradun | Garam Dibba',
    description: `Garam Dibba is a vegetarian tiffin service in Dehradun with seven protein bowls, a two-week North Indian menu for lunch and dinner, and flexible plans from ₹${FROM.lunch} a box.`,
    images: ['/images/garam-dibba-pesto-paneer-protein-bowl.webp'],
  },
  '/healthy-tiffin-dehradun': {
    title: 'Healthy Tiffin Service in Dehradun | Garam Dibba',
    description:
      'Looking for a healthy tiffin service in Dehradun? Garam Dibba offers vegetarian, protein-focused meals built around convenience, variety and modern flavours.',
    images: ['/images/garam-dibba-tex-mex-paneer-protein-bowl.webp'],
  },
  '/about': {
    title: 'The Person Behind Garam Dibba | Our Story',
    description:
      'Garam Dibba started with a mother wondering what her children would eat away from home. Meet Pooja Kukreja, the co-founder who runs the kitchen.',
    images: ['/images/garam-dibba-co-founder-pooja-kukreja.webp', '/images/garam-dibba-kitchen-team-dehradun.webp'],
  },
  '/contact': {
    title: 'Contact Garam Dibba | Tiffin Service in Dehradun',
    description:
      'Call, WhatsApp or email Garam Dibba to order vegetarian tiffin in Dehradun or check delivery availability for your area.',
  },
}
