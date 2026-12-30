import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import { PaginaGuia } from '@/components/paginas/Guias'
import { GUIAS, guia } from '@/lib/guias'
import { faqLd, guiaLd, meta, migasLd } from '@/lib/seo'
type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => GUIAS.map(g => ({ slug: g.slug }))
export async function generateMetadata({ params }: P) { const g = guia((await params).slug); return g ? meta(g.tituloSeo, g.descripcion, `/guias/${g.slug}`) : {} }
export default async function Pagina({ params }: P) {
  const g = guia((await params).slug) ?? notFound()
  return <><JsonLd datos={guiaLd(g)} /><JsonLd datos={faqLd(g.faq)} /><JsonLd datos={migasLd(g.titulo, `/guias/${g.slug}`)} /><PaginaGuia g={g} /></>
}
