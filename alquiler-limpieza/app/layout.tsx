import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/gabarito'
import '@fontsource-variable/atkinson-hyperlegible-next'
import './globals.css'
import { NEGOCIO, SITE_URL } from '@/lib/config'
import { indexable } from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), title: { default: NEGOCIO.nombre, template: `%s | ${NEGOCIO.nombre}` },
  robots: indexable ? undefined : { index: false, follow: false },
}
export const viewport: Viewport = { themeColor: '#c2185b' }
export default function Raiz({ children }: { children: React.ReactNode }) { return <html lang="es"><body>{children}</body></html> }
