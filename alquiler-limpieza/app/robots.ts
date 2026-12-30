import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/config'
import { indexable } from '@/lib/seo'
export default (): MetadataRoute.Robots => ({ rules: { userAgent: '*', allow: '/', disallow: ['/panel', '/api/'] }, ...(indexable && { sitemap: SITE_URL + '/sitemap.xml' }) })
