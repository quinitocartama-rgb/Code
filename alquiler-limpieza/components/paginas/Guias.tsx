import Link from 'next/link'
import { maquina } from '../../lib/config.ts'
import { GUIAS, type Bloque, type Guia } from '../../lib/guias.ts'
import { DibujoMaquina } from '../Dibujos.tsx'
import { Preguntas } from '../Marco.tsx'

export const TarjetasGuias = ({ lista = GUIAS }: { lista?: Guia[] }) => <div className="maquinas guias">{lista.map(g => <article key={g.slug}><DibujoMaquina slug={g.maquina} /><h3><Link href={`/guias/${g.slug}`}>{g.titulo}</Link></h3><p>{g.descripcion}</p></article>)}</div>

export const IndiceGuias = () => <>
  <section className="ficha"><div className="ancho"><nav className="migas" aria-label="Migas"><Link href="/">Inicio</Link> / Guías</nav><h1>Guías para limpiar en casa</h1><p className="entrada">Qué puedes limpiar tú, cómo hacerlo sin estropear la tela y cuándo es mejor llamar a alguien.</p></div></section>
  <section className="banda"><div className="ancho"><TarjetasGuias /></div></section></>

const Parte = ({ b }: { b: Bloque }) => <><h2>{b.h}</h2>{b.p?.map(p => <p key={p}>{p}</p>)}
  {b.lista && <ul className="lista">{b.lista.map(x => <li key={x}>{x}</li>)}</ul>}
  {b.pasos && <ol className="pasos">{b.pasos.map(([t, x]) => <li key={t}><b>{t}</b>{x}</li>)}</ol>}
  {b.tabla && <table className="precios casos"><tbody>{b.tabla.map(([a, c]) => <tr key={a}><th scope="row">{a}</th><td>{c}</td></tr>)}</tbody></table>}
  {b.fuente && <p className="nota"><a href={b.fuente[1]} rel="noreferrer">{b.fuente[0]}</a>.</p>}</>

export function PaginaGuia({ g }: { g: Guia }) {
  const m = maquina(g.maquina)!, i = GUIAS.indexOf(g)
  return <>
    <section className="ficha"><div className="ancho"><nav className="migas" aria-label="Migas"><Link href="/">Inicio</Link> / <Link href="/guias">Guías</Link></nav><h1>{g.titulo}</h1><p className="entrada">{g.respuesta}</p></div></section>
    <section className="banda"><div className="ancho articulo"><article className="prosa">{g.bloques.map(b => <Parte key={b.h} b={b} />)}<h2>Preguntas</h2><Preguntas lista={g.faq} /></article>
      <aside><DibujoMaquina slug={m.slug} /><h2>{m.nombre}</h2><p className="precio"><b>{m.precio} €</b> por 24 horas</p><Link className="boton grande" href={`/maquinas/${m.slug}`}>Ver días libres</Link></aside></div></section>
    <section className="banda cielo"><div className="ancho"><h2>Más guías</h2><TarjetasGuias lista={[1, 2, 3].map(n => GUIAS[(i + n) % GUIAS.length])} /></div></section></>
}
