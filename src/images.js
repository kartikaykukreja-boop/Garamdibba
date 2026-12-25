// Static imports let next/image read each photo's dimensions at build time,
// generate blur placeholders and serve resized AVIF/WebP versions.
import heroDesktop from '../public/images/garam-dibba-veg-tiffin-dehradun-hero-desktop.webp'
import heroMobile from '../public/images/garam-dibba-veg-tiffin-dehradun-hero-mobile.webp'
import hotAndSourPaneer from '../public/images/garam-dibba-hot-and-sour-paneer-protein-bowl.webp'
import tandooriMalaiPaneer from '../public/images/garam-dibba-tandoori-malai-paneer-protein-bowl.webp'
import pindiChole from '../public/images/garam-dibba-pindi-chole-protein-bowl.webp'
import paneerLababdar from '../public/images/garam-dibba-paneer-lababdar-protein-bowl.webp'
import texMex from '../public/images/garam-dibba-tex-mex-paneer-protein-bowl.webp'
import paneerPasanda from '../public/images/garam-dibba-paneer-pasanda-bowl.webp'
import pestoPaneer from '../public/images/garam-dibba-pesto-paneer-protein-bowl.webp'
import everydayDabba from '../public/images/garam-dibba-everyday-dabba-veg-thali-tiffin.webp'
import dinnerPavBhaji from '../public/images/garam-dibba-dinner-pav-bhaji.webp'
import dinnerPaneerBhurji from '../public/images/garam-dibba-dinner-paneer-bhurji-pav.webp'
import kitchenTeam from '../public/images/garam-dibba-kitchen-team-dehradun.webp'
import tiffinDelivery from '../public/images/garam-dibba-tiffin-delivery-dehradun.webp'
import founder from '../public/images/garam-dibba-co-founder-pooja.webp'
import founderWide from '../public/images/garam-dibba-co-founder-pooja-kukreja.webp'
import tiffinArt from '../public/images/garam-dibba-hand-drawn-tiffin-illustration.webp'
import whatsappQr from '../public/images/garam-dibba-whatsapp-menu-qr.png'
import rajmaChawal from '../public/images/garam-dibba-rajma-chawal-lunch-tiffin.webp'
import alooParatha from '../public/images/garam-dibba-aloo-paratha-with-curd.webp'
import choleBhature from '../public/images/tea-time-chole-bhature.webp'
import poha from '../public/images/tea-time-poha.webp'
import idliVadaSambar from '../public/images/tea-time-idli-vada-sambar.webp'
import vadaPav from '../public/images/tea-time-vada-pav.webp'
import vadaPavChutneys from '../public/images/tea-time-vada-pav-chutneys.webp'
import friedRiceManchurian from '../public/images/tea-time-fried-rice-manchurian.webp'

export const bowlImages = {
  'hot-and-sour-paneer': hotAndSourPaneer,
  'tandoori-malai-paneer': tandooriMalaiPaneer,
  'pindi-chole': pindiChole,
  'paneer-lababdar': paneerLababdar,
  'tex-mex': texMex,
  'paneer-pasanda': paneerPasanda,
  'pesto-paneer': pestoPaneer,
}

const photo = (src, alt, caption) => ({ src, alt, caption })

export const photos = {
  heroDesktop,
  heroMobile,
  everydayDabba: photo(everydayDabba, 'Open Garam Dibba veg tiffin with dal, sabzi, rice, rotis, salad and lime.', 'Everyday Dabba'),
  dinnerPavBhaji: photo(dinnerPavBhaji, 'Pav bhaji with buttered pav, green chutney and onion from Garam Dibba.', 'Pav bhaji'),
  dinnerPaneerBhurji: photo(dinnerPaneerBhurji, 'Paneer bhurji with soft pav from Garam Dibba.', 'Paneer bhurji pav'),
  kitchenTeam: photo(kitchenTeam, 'Garam Dibba kitchen team member smiling with a freshly packed veg tiffin in Dehradun.'),
  tiffinDelivery: photo(tiffinDelivery, 'Packed Garam Dibba tiffin box in its red sleeve, ready for delivery in Dehradun.'),
  founder: photo(founder, 'Pooja Kukreja, co-founder of Garam Dibba, smiling with a cup of tea.'),
  founderWide: photo(founderWide, 'Pooja Kukreja, co-founder of Garam Dibba, smiling in a peach saree with a glass of tea.'),
  tiffinArt: photo(tiffinArt, 'Hand-drawn illustration of Garam Dibba tiffin boxes.'),
  whatsappQr: photo(whatsappQr, 'QR code to get the Garam Dibba menu on WhatsApp.'),
  rajmaChawal: photo(rajmaChawal, 'Rajma chawal, a homestyle North Indian lunch from the Garam Dibba tiffin menu.', 'Rajma chawal'),
  alooParatha: photo(alooParatha, 'Aloo paratha served with fresh curd, from the Garam Dibba lunch menu.', 'Aloo paratha'),
}

export const dishGallery = [
  photos.rajmaChawal,
  photo(choleBhature, 'Chole bhature from the Tea Time kitchen, where Garam Dibba’s cooking began.', 'Chole bhature'),
  photos.alooParatha,
  photo(poha, 'Poha with peanuts, onion and coriander from the Tea Time kitchen.', 'Poha'),
  photo(idliVadaSambar, 'Idli and vada with sambar and coconut chutney from the Tea Time kitchen.', 'Idli vada sambar'),
  photo(vadaPav, 'Mumbai-style vada pav with spiced potato filling from the Tea Time kitchen.', 'Vada pav'),
  photo(vadaPavChutneys, 'Vada pav with green chutney, dry garlic chutney and pickled onion, from the Tea Time kitchen.', 'Vada pav and chutneys'),
  photo(friedRiceManchurian, 'Vegetable fried rice with manchurian gravy from the Tea Time kitchen.', 'Fried rice manchurian'),
]

export const instagramPhotos = [
  photos.everydayDabba,
  photos.dinnerPavBhaji,
  photo(hotAndSourPaneer, '', 'Hot & Sour Paneer Bowl'),
  photos.dinnerPaneerBhurji,
  photos.rajmaChawal,
  photos.alooParatha,
].map((item) => ({ ...item, alt: '' }))
