import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import PaginaMaquina from '@/components/paginas/PaginaMaquina'
import { MAQUINAS, maquina } from '@/lib/config'
import { faqLd, maquinaLd, meta, migasLd } from '@/lib/seo'
type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => MAQUINAS.map(m => ({ slug: m.slug }))
export async function generateMetadata({ params }: P) { const m = maquina((await params).slug); return m ? meta(m.titulo, m.descripcion, `/maquinas/${m.slug}`) : {} }
export default async function Pagina({ params }: P) {
  const m = maquina((await params).slug) ?? notFound()
  return <><JsonLd datos={maquinaLd(m)} /><JsonLd datos={faqLd(m.faq)} /><JsonLd datos={migasLd(m.nombre, `/maquinas/${m.slug}`)} /><PaginaMaquina m={m} /></>
}
