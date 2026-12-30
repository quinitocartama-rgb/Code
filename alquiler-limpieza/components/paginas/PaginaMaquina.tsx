import Link from 'next/link'
import { FIANZA, MAQUINAS, SUPLEMENTO_ENTREGA, type Maquina } from '../../lib/config.ts'
import { GUIAS } from '../../lib/guias.ts'
import { DibujoMaquina } from '../Dibujos.tsx'
import { Preguntas } from '../Marco.tsx'
import Reserva from '../Reserva.tsx'

export default function PaginaMaquina({ m }: { m: Maquina }) {
  return <>
    <section className="ficha"><div className="ancho partido">
      <div><nav className="migas" aria-label="Migas"><Link href="/">Inicio</Link> / {m.nombre}</nav><h1>{m.h1}</h1><p className="entrada">{m.entrada}</p>
        <p className="precio"><b>{m.precio} €</b> por 24 horas, más {FIANZA} € de fianza que recuperas</p><a className="boton grande" href="#calendario">Ver días libres</a></div>
      <DibujoMaquina slug={m.slug} />
    </div></section>
    <section className="banda"><div className="ancho partido">
      <div><h2>Para qué sirve</h2><ul className="lista">{m.sirve.map(s => <li key={s}>{s}</li>)}</ul></div>
      <div><h2>Cuándo no usarla</h2><p>{m.noSirve}</p></div>
    </div></section>
    <section className="banda rosa" id="calendario"><div className="ancho"><h2>Reserva tu {m.nombre.toLowerCase()}</h2><Reserva fija={m.slug} key={m.slug} /></div></section>
    <section className="banda"><div className="ancho"><h2>Cómo se usa</h2><ol className="pasos cuatro">{m.pasos.map(([t, x]) => <li key={t}><b>{t}</b>{x}</li>)}</ol></div></section>
    <section className="banda cielo"><div className="ancho"><h2>Preguntas sobre esta máquina</h2><Preguntas lista={[...m.faq, ['¿Me la lleváis a casa?', `Sí, por ${SUPLEMENTO_ENTREGA} € la llevamos y volvemos a por ella. Si la recoges y la devuelves tú, no pagas nada más.`]]} />
      <p className="otras">También alquilamos: {MAQUINAS.filter(x => x.slug !== m.slug).map((x, i) => <span key={x.slug}>{i > 0 && ' y '}<Link href={`/maquinas/${x.slug}`}>{x.nombre.toLowerCase()}</Link></span>)}.</p>
      <p>Guías: {GUIAS.filter(g => g.maquina === m.slug).map((g, i) => <span key={g.slug}>{i > 0 && ' · '}<Link href={`/guias/${g.slug}`}>{g.titulo}</Link></span>)}</p></div></section>
  </>
}
