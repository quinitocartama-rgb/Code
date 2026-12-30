import Link from 'next/link'
import { HORARIO_TEXTO, MAQUINAS, NEGOCIO } from '../lib/config.ts'
import { Logo } from './Dibujos.tsx'

export default function Marco({ children }: { children: React.ReactNode }) {
  return <>
    <a className="saltar" href="#contenido">Ir al contenido</a>
    <header className="cabecera"><div className="ancho">
      <Link href="/" aria-label={`${NEGOCIO.nombre}, inicio`}><Logo nombre={NEGOCIO.nombre} /></Link>
      <nav aria-label="Principal">{MAQUINAS.map(m => <Link key={m.slug} href={`/maquinas/${m.slug}`}>{m.corto}</Link>)}<Link href="/entrega">Entrega</Link><Link href="/guias">Guías</Link></nav>
      <Link className="boton" href="/reservar">Reservar</Link>
    </div></header>
    <main id="contenido">{children}</main>
    <footer className="pie"><div className="ancho">
      <div><Logo nombre={NEGOCIO.nombre} /><p>Alquiler de máquinas de limpieza por 24 horas en {NEGOCIO.ciudad} y alrededores. Recogidas y entregas {HORARIO_TEXTO}.</p>
        <p>{NEGOCIO.telefono ? <a href={`tel:${NEGOCIO.telefono.replace(/\s/g, '')}`}>{NEGOCIO.telefono}</a> : 'Teléfono y dirección, próximamente.'}{NEGOCIO.direccion && <><br />{NEGOCIO.direccion}</>}{NEGOCIO.email && <><br /><a href={`mailto:${NEGOCIO.email}`}>{NEGOCIO.email}</a></>}</p></div>
      <nav aria-label="Máquinas"><strong>Máquinas</strong>{MAQUINAS.map(m => <Link key={m.slug} href={`/maquinas/${m.slug}`}>{m.nombre}</Link>)}</nav>
      <nav aria-label="Información"><strong>Información</strong><Link href="/entrega">Entrega a domicilio</Link><Link href="/guias">Guías de limpieza</Link><Link href="/condiciones">Condiciones de alquiler</Link><Link href="/privacidad">Privacidad</Link></nav>
    </div></footer>
  </>
}

export const Preguntas = ({ lista }: { lista: [string, string][] }) =>
  <div className="preguntas">{lista.map(([p, r]) => <details key={p}><summary><h3>{p}</h3></summary><p>{r}</p></details>)}</div>
