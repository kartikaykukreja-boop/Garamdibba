import { SITE_URL, pageMeta } from '../siteData.js'

export default function sitemap() {
  return Object.entries(pageMeta).map(([route, { images = [] }]) => ({
    url: route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`,
    changeFrequency: 'weekly',
    priority: route === '/' || route === '/tiffin-service-dehradun' ? 1 : 0.8,
    images: images.map((image) => `${SITE_URL}${image}`),
  }))
}
