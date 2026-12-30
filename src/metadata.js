import { FROM, pageMeta } from './siteData.js'

const shareImage = {
  url: '/images/garam-dibba-veg-tiffin-dehradun-share.jpg',
  width: 1200,
  height: 630,
  alt: `Garam Dibba homestyle veg tiffin in Dehradun, plans from ₹${FROM.lunch} per box.`,
}

// Next.js metadata for one route (title, description, canonical, Open Graph).
export function buildMetadata(route) {
  const { title, description } = pageMeta[route]

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: route },
    openGraph: {
      type: 'website',
      siteName: 'Garam Dibba',
      locale: 'en_IN',
      title,
      description,
      url: route,
      images: [shareImage],
    },
    twitter: { card: 'summary_large_image', title, description, images: [shareImage] },
  }
}
