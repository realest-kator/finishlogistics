import { MetadataRoute } from 'next'

const BASE = process.env.NEXT_PUBLIC_APP_URL || 'https://finishlogistics.com'

const STATIC_ROUTES: Array<{
  path: string
  priority: number
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
}> = [
  { path: '/', priority: 1.0, changeFrequency: 'daily' },
  { path: '/tracking', priority: 0.9, changeFrequency: 'daily' },
  { path: '/shipments/new', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/dashboard', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/services/freight', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/services/customs', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/services/ecommerce', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/services/parcel-delivery', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/partners', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/support/faq', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/support/claims', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/support/locations', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/support/track-and-trace', priority: 0.6, changeFrequency: 'monthly' },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return STATIC_ROUTES.map(route => ({
    url: `${BASE}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}
