import Link from 'next/link'
import { FAQ, FIANZA, MAQUINAS, SUPLEMENTO_ENTREGA, ZONAS } from '../../lib/config.ts'
import AntesDespues from '../AntesDespues.tsx'
import { DibujoMaquina } from '../Dibujos.tsx'
import { Preguntas } from '../Marco.tsx'
import Reserva from '../Reserva.tsx'

export default function Inicio() {
  return <>
    <section className="heroe"><AntesDespues /><div className="ancho"><div className="heroe-texto">
      <h1>Alquiler de máquinas de limpieza en Málaga</h1>
      <p>Deja el sofá, el coche o la terraza como nuevos sin comprar la máquina. Desde {Math.min(...MAQUINAS.map(m => m.precio))} € por 24 horas, y pagas en efectivo.</p>
      <Link className="boton grande" href="/reservar">Ver días libres</Link>
    </div></div></section>
    <section className="banda"><div className="ancho">
      <h2>¿Qué quieres limpiar?</h2>
      <div className="maquinas">{MAQUINAS.map(m => <article key={m.slug}>
        <DibujoMaquina slug={m.slug} /><h3><Link href={`/maquinas/${m.slug}`}>{m.nombre}</Link></h3>
        <ul>{m.sirve.map(s => <li key={s}>{s}</li>)}</ul><p className="precio"><b>{m.precio} €</b> por 24 horas</p>
      </article>)}</div>
    </div></section>
    <section className="banda rosa" id="reservar"><div className="ancho"><h2>Elige máquina, día y hora</h2><Reserva /></div></section>
    <section className="banda"><div className="ancho partido">
      <div><h2>Cómo funciona el alquiler</h2><ol className="pasos">
        <li><b>Reservas el día</b>Sin tarjeta y sin crear una cuenta. Te confirmamos por teléfono o WhatsApp.</li>
        <li><b>La recoges o te la llevamos</b>Pagas el alquiler y la fianza en efectivo, y te explicamos cómo se usa.</li>
        <li><b>La devuelves a las 24 horas</b>La revisamos contigo y, si está en perfecto estado, recuperas la fianza.</li></ol></div>
      <div><h2>Lo que vas a pagar</h2><table className="precios"><tbody>
        {MAQUINAS.map(m => <tr key={m.slug}><th scope="row">{m.nombre}</th><td>{m.precio} €</td></tr>)}
        <tr><th scope="row">Recogerla tú</th><td>0 €</td></tr><tr><th scope="row">Llevarla y recogerla en tu casa</th><td>{SUPLEMENTO_ENTREGA} €</td></tr>
        <tr className="fianza"><th scope="row">Fianza, se devuelve</th><td>{FIANZA} €</td></tr></tbody></table></div>
    </div></section>
    <section className="banda cielo"><div className="ancho partido">
      <div><h2>Entregamos en Málaga y alrededores</h2><p>Llevamos la máquina a {ZONAS.slice(0, -1).join(', ')} y {ZONAS.at(-1)}. ¿Vives en otro sitio? Puedes venir a recogerla.</p><p><Link href="/entrega">Cómo funciona la entrega</Link></p></div>
      <div><h2>¿Primera vez con una de estas?</h2><p>No hace falta experiencia. Lee antes qué telas admiten agua, cuánto tarda en secar y qué error deja cercos.</p><p><Link href="/guias/limpiar-sofa">Guía para limpiar un sofá en casa</Link> · <Link href="/guias">Todas las guías</Link></p></div>
    </div></section>
    <section className="banda"><div className="ancho"><h2>Preguntas frecuentes</h2><Preguntas lista={FAQ} /></div></section>
  </>
}
