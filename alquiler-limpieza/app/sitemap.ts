import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/config'
import { RUTAS } from '@/lib/seo'
export default (): MetadataRoute.Sitemap => RUTAS.map(r => ({ url: SITE_URL + (r || '/') }))
