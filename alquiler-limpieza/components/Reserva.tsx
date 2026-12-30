'use client'
import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api.ts'
import { DIAS_VISTA, FIANZA, HORAS_PENDIENTE, MAQUINAS, MAX_DIAS, NEGOCIO, SUPLEMENTO_ENTREGA, maquina as buscar, type Slug } from '../lib/config.ts'
import { conHora, dia, fechaCorta, fechaLarga, hora, mesSiguiente, nombreMes, semanasDelMes, sumarDias } from '../lib/fechas.ts'
import { calcularTotal, horasLibres, type Disponibilidad, type Errores } from '../lib/reglas.ts'

type Hecha = { codigo: string; inicio: string; fin: string; total: number; fianza: number; maquina: string; entrega: boolean }
const VACIO = { nombre: '', telefono: '', direccion: '', web: '' }
export const Campo = ({ id, etiqueta, error, children }: { id: string; etiqueta: string; error?: string; children: React.ReactNode }) =>
  <div className="campo"><label htmlFor={id}>{etiqueta}</label>{children}{error && <p className="error" id={id + '-error'}>{error}</p>}</div>

export default function Reserva({ fija }: { fija?: Slug }) {
  const [slug, setSlug] = useState<Slug>(fija ?? 'limpiadora-sofas')
  const [disp, setDisp] = useState<Disponibilidad | null>(null)
  const [fallo, setFallo] = useState('')
  const [mes, setMes] = useState('')
  const [dias, setDias] = useState(1)
  const [fecha, setFecha] = useState('')
  const [h, setH] = useState<number | null>(null)
  const [entrega, setEntrega] = useState(false)
  const [d, setD] = useState(VACIO)
  const [errores, setErrores] = useState<Errores>({})
  const [enviando, setEnviando] = useState(false)
  const [hecha, setHecha] = useState<Hecha | null>(null)

  const cargar = useCallback(async (s: Slug, vigente: () => boolean = () => true) => {
    const r = await api(`/api/disponibilidad?maquina=${s}`)
    if (!vigente()) return
    if (!r.ok) return setFallo('No hemos podido cargar el calendario.')
    setFallo(''); setDisp(r.datos); setMes(m => m || dia(r.datos.ahora).slice(0, 8) + '01')
  }, [])
  useEffect(() => { let v = true; setDisp(null); cargar(slug, () => v); return () => { v = false } }, [slug, cargar])

  const elegir = (s: Slug) => { setSlug(s); setFecha(''); setH(null) }
  const m = buscar(slug)!
  const horas = disp && fecha ? horasLibres(disp, fecha, dias) : []
  const horaOk = h !== null && horas.some(x => x.hora === h && x.libres > 0)
  const inicio = horaOk ? conHora(fecha, h!) : ''
  const hoy = disp ? dia(disp.ahora) : '', tope = hoy && sumarDias(hoy, DIAS_VISTA)
  const cambia = (k: keyof typeof VACIO) => (e: React.ChangeEvent<HTMLInputElement>) => setD({ ...d, [k]: e.target.value })
  const attrs = (id: string) => ({ id, 'aria-invalid': !!errores[id], 'aria-describedby': errores[id] ? id + '-error' : undefined })

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (enviando) return
    setEnviando(true); setErrores({})
    const r = await api('/api/reservas', 'POST', { maquina: slug, inicio, dias, entrega, ...d })
    setEnviando(false)
    if (r.ok) { setHecha(r.datos); return }
    const er: Errores = r.datos.errores ?? { general: r.datos.error }
    setErrores(er)
    if (r.estado === 409) { setH(null); cargar(slug) }
    document.getElementById(['nombre', 'telefono', 'direccion'].find(k => er[k]) ?? '')?.focus()
  }

  if (hecha) {
    const nombre = buscar(hecha.maquina)!.nombre
    const mensaje = `Hola, he reservado la ${nombre.toLowerCase()} para el ${fechaLarga(hecha.inicio)} a las ${hora(hecha.inicio)}. Código: ${hecha.codigo}`
    return <div className="reserva hecha" role="status">
      <h3>Tu reserva está hecha. Falta que la confirmemos</h3>
      <p className="codigo">{hecha.codigo}</p>
      <dl>
        <div><dt>Máquina</dt><dd>{nombre}</dd></div>
        <div><dt>{hecha.entrega ? 'Te la llevamos' : 'La recoges'}</dt><dd>{fechaLarga(hecha.inicio)}, a las {hora(hecha.inicio)}</dd></div>
        <div><dt>{hecha.entrega ? 'La recogemos' : 'La devuelves'}</dt><dd>{fechaLarga(hecha.fin)}, antes de las {hora(hecha.fin)}</dd></div>
        <div><dt>En efectivo</dt><dd>{hecha.total} € + {hecha.fianza} € de fianza</dd></div>
      </dl>
      <p>Te guardamos la máquina y te contactaremos por teléfono o WhatsApp. Si no llegamos a confirmarla en {HORAS_PENDIENTE} horas, o antes de la hora de recogida, la fecha vuelve a quedar libre.</p>
      <div className="fila">{NEGOCIO.whatsapp && <a className="boton" href={`https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`}>Avisar por WhatsApp</a>}
        <button className="boton claro" type="button" onClick={() => { setHecha(null); setFecha(''); setH(null); cargar(slug) }}>Hacer otra reserva</button></div>
    </div>
  }

  return <form className="reserva" onSubmit={enviar} noValidate>
    <div className="paso-cal">
      {!fija && <fieldset><legend>Máquina</legend><div className="opciones">{MAQUINAS.map(x =>
        <label key={x.slug}><input type="radio" name="maquina" id={'m-' + x.slug} checked={slug === x.slug} onChange={() => elegir(x.slug)} /><span><b>{x.corto}</b>{x.precio} € al día</span></label>)}</div></fieldset>}
      <Campo id="dias" etiqueta="¿Cuánto tiempo la necesitas?"><select id="dias" value={dias} onChange={e => setDias(+e.target.value)}>{Array.from({ length: MAX_DIAS }, (_, i) => <option key={i} value={i + 1}>{(i + 1) * 24} horas ({i ? `${i + 1} días` : '1 día'})</option>)}</select></Campo>
      {fallo ? <p className="error" role="alert">{fallo} <button type="button" className="enlace" onClick={() => cargar(slug)}>Reintentar</button></p>
        : !disp ? <p className="cargando" role="status">Cargando días libres…</p> : <>
        <div className="mes"><button type="button" aria-label="Mes anterior" disabled={mes <= hoy} onClick={() => setMes(mesSiguiente(mes, -1))}>‹</button><strong aria-live="polite">{nombreMes(mes)}</strong><button type="button" aria-label="Mes siguiente" disabled={mesSiguiente(mes, 1) > tope} onClick={() => setMes(mesSiguiente(mes, 1))}>›</button></div>
        <div className="calendario">
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => <span key={x} aria-hidden="true">{x}</span>)}
          {semanasDelMes(mes).map((f, i) => {
            if (!f) return <i key={i} />
            const fuera = f < hoy || f > tope
            const libres = fuera ? 0 : Math.max(...horasLibres(disp, f, dias).map(x => x.libres))
            const nota = fuera ? '' : libres ? `${libres} libre${libres > 1 ? 's' : ''}` : f === hoy ? 'No queda' : 'Completo'
            return <button key={f} type="button" disabled={!libres} className={fuera ? 'fuera' : libres ? '' : 'completo'} aria-pressed={f === fecha} aria-label={`${fechaLarga(f)}${nota ? ', ' + nota : ''}`} onClick={() => { setFecha(f); setH(null) }}><b>{+f.slice(8)}</b><small>{libres ? <>{libres}<span> libre{libres > 1 && 's'}</span></> : nota}</small></button>
          })}
        </div>
        {fecha && <fieldset><legend>Hora de {entrega ? 'entrega' : 'recogida'} el {fechaLarga(fecha)}</legend><div className="horas">{horas.map(x =>
          <button key={x.hora} type="button" disabled={!x.libres} aria-pressed={h === x.hora} onClick={() => setH(x.hora)}>{x.hora}:00</button>)}</div></fieldset>}
      </>}
      {errores.inicio && <p className="error" role="alert">{errores.inicio}</p>}
    </div>
    <div className="paso-datos">
      <fieldset><legend>¿Cómo la quieres?</legend><div className="opciones dos">
        <label><input type="radio" name="modo" id="recoger" checked={!entrega} onChange={() => setEntrega(false)} /><span><b>La recojo yo</b>Sin coste</span></label>
        <label><input type="radio" name="modo" id="llevar" checked={entrega} onChange={() => setEntrega(true)} /><span><b>Me la lleváis</b>{SUPLEMENTO_ENTREGA} € más</span></label></div></fieldset>
      {entrega && <Campo id="direccion" etiqueta="Dirección de entrega" error={errores.direccion}><input {...attrs('direccion')} value={d.direccion} onChange={cambia('direccion')} autoComplete="street-address" /></Campo>}
      <Campo id="nombre" etiqueta="Nombre" error={errores.nombre}><input {...attrs('nombre')} value={d.nombre} onChange={cambia('nombre')} autoComplete="name" /></Campo>
      <Campo id="telefono" etiqueta="Teléfono (te confirmamos por aquí)" error={errores.telefono}><input {...attrs('telefono')} type="tel" value={d.telefono} onChange={cambia('telefono')} autoComplete="tel" /></Campo>
      <div className="trampa" aria-hidden="true"><label htmlFor="web">No rellenar</label><input id="web" tabIndex={-1} autoComplete="off" value={d.web} onChange={cambia('web')} /></div>
      <div className="cuenta" aria-live="polite">
        <p>{inicio ? <>Del <b>{fechaCorta(inicio)}, {hora(inicio)}</b> al <b>{fechaCorta(sumarDias(inicio, dias))}, {hora(inicio)}</b></> : 'Elige día y hora en el calendario'}</p>
        <p className="total"><span>Alquiler</span><b>{calcularTotal(slug, dias, entrega)} €</b></p>
        <p><span>Fianza, se devuelve</span><b>{FIANZA} €</b></p>
      </div>
      {errores.general && <p className="error" role="alert">{errores.general}</p>}
      <button className="boton grande" disabled={enviando || !inicio}>{enviando ? 'Reservando…' : `Reservar ${m.corto === 'Hidrolimpiadora' ? 'hidrolimpiadora' : 'limpiadora'}`}</button>
      <p className="nota">Pagas en efectivo al {entrega ? 'recibirla' : 'recogerla'}. Al reservar aceptas las <a href="/condiciones" target="_blank">condiciones</a> y la <a href="/privacidad" target="_blank">política de privacidad</a>.</p>
    </div>
  </form>
}
