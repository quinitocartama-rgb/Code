import type { Metadata } from 'next'
import { FAQ, MAQUINAS, NEGOCIO, SITE_URL, ZONAS, type Maquina } from './config.ts'
import { GUIAS, type Guia } from './guias.ts'

export const indexable = !!process.env.NEXT_PUBLIC_SITE_URL
export const meta = (title: string, description: string, ruta: string): Metadata => ({
  title, description, alternates: { canonical: ruta },
  openGraph: { title, description, url: ruta, siteName: NEGOCIO.nombre, locale: 'es_ES', type: 'website', images: [{ url: '/compartir.png', width: 1200, height: 630, alt: 'Un sofá a medio limpiar' }] },
  twitter: { card: 'summary_large_image' },
})
const ctx = 'https://schema.org', id = SITE_URL + '/#negocio'
export const negocioLd = {
  '@context': ctx, '@type': 'LocalBusiness', '@id': id, name: NEGOCIO.nombre, url: SITE_URL,
  description: 'Alquiler de máquinas de limpieza por 24 horas en Málaga: limpiadoras de sofás, de tapicerías e hidrolimpiadoras.',
  ...(NEGOCIO.telefono && { telephone: NEGOCIO.telefono }), ...(NEGOCIO.email && { email: NEGOCIO.email }),
  address: { '@type': 'PostalAddress', ...(NEGOCIO.direccion && { streetAddress: NEGOCIO.direccion }), addressLocality: 'Málaga', addressRegion: 'Málaga', addressCountry: 'ES' },
  areaServed: ZONAS, paymentAccepted: 'Efectivo', currenciesAccepted: 'EUR', priceRange: '20-25 €',
  openingHoursSpecification: [['09:00', '14:00'], ['17:00', '21:00']].map(([opens, closes]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens, closes })),
}
export const faqLd = (l: [string, string][] = FAQ) => ({ '@context': ctx, '@type': 'FAQPage', mainEntity: l.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
export const maquinaLd = (m: Maquina) => ({
  '@context': ctx, '@type': 'Service', name: m.h1, serviceType: 'Alquiler de máquinas de limpieza', description: m.descripcion, url: `${SITE_URL}/maquinas/${m.slug}`, areaServed: ZONAS, provider: { '@id': id, '@type': 'LocalBusiness', name: NEGOCIO.nombre },
  offers: { '@type': 'Offer', priceCurrency: 'EUR', price: m.precio, businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut', priceSpecification: { '@type': 'UnitPriceSpecification', price: m.precio, priceCurrency: 'EUR', unitCode: 'DAY' } },
})
export const migasLd = (nombre: string, ruta: string) => ({ '@context': ctx, '@type': 'BreadcrumbList', itemListElement: [['Inicio', ''], [nombre, ruta]].map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + r })) })
export const guiaLd = (g: Guia) => ({ '@context': ctx, '@type': 'Article', headline: g.titulo, description: g.descripcion, inLanguage: 'es', datePublished: g.fecha, dateModified: g.fecha, mainEntityOfPage: `${SITE_URL}/guias/${g.slug}`, image: SITE_URL + '/compartir.png', author: { '@id': id, '@type': 'Organization', name: NEGOCIO.nombre }, publisher: { '@id': id, '@type': 'Organization', name: NEGOCIO.nombre } })
export const RUTAS = ['', ...MAQUINAS.map(m => `/maquinas/${m.slug}`), '/reservar', '/entrega', '/guias', ...GUIAS.map(g => `/guias/${g.slug}`), '/condiciones', '/privacidad']
