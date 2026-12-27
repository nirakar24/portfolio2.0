import type { MetadataRoute } from 'next'
import { cases, SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...cases.map(p => `/work/${p.slug}`)].map(path => ({ url: SITE_URL + path }))
}
