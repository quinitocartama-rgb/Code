'use client'
import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api.ts'
import { HORAS, MAQUINAS, NEGOCIO, maquina } from '../lib/config.ts'
import { conHora, dia, fechaCorta, fechaLarga, hora, minutosEntre, sumarDias } from '../lib/fechas.ts'
import { OCUPAN, aplicarAccion, atrasada, type Errores, type Reserva } from '../lib/reglas.ts'
import { Campo } from './Reserva.tsx'
import { Logo } from './Dibujos.tsx'

type Datos = { ahora: string; reservas: Reserva[]; unidades: { id: string; maquina: string }[] }
type Vista = 'hoy' | 'calendario' | 'reservas'
const ESTADO: Record<string, string> = { pendiente: 'Por confirmar', confirmada: 'Confirmada', entregada: 'Fuera', devuelta: 'Devuelta', cancelada: 'Cancelada', caducada: 'Caducada', bloqueo: 'Bloqueada' }
const FIANZA_TXT: Record<string, string> = { no: 'Sin recibir', recibida: 'La tenemos', devuelta: 'Devuelta', retenida: 'Retenida' }
const SIGUIENTE: Record<string, [string, string]> = { pendiente: ['confirmar', 'Confirmar'], confirmada: ['entregar', 'Marcar entregada'], entregada: ['devolver', 'Marcar devuelta'] }

export default function Panel({ aviso }: { aviso?: React.ReactNode }) {
  const [datos, setDatos] = useState<Datos | null>(null)
  const [fuera, setFuera] = useState(false)
  const [error, setError] = useState('')
  const [vista, setVista] = useState<Vista>('hoy')
  const [abierta, setAbierta] = useState<string | null>(null)
  const [alta, setAlta] = useState(false)

  const cargar = useCallback(async () => {
    const r = await api('/api/panel/reservas')
    if (r.estado === 401) { setDatos(null); return setFuera(true) }
    if (!r.ok) return setError(r.datos.error ?? 'No se han podido cargar las reservas.')
    setFuera(false); setError(''); setDatos(r.datos)
  }, [])
  useEffect(() => { cargar(); const t = setInterval(() => { if (!document.hidden) cargar() }, 60000); return () => clearInterval(t) }, [cargar])

  async function accion(id: string, b: object) {
    // Se ve al momento; después manda lo que diga el servidor.
    setDatos(d => d && { ...d, reservas: d.reservas.map(r => r.id === id ? { ...r, ...aplicarAccion(r, b, d.ahora) } : r) })
    const r = await api(`/api/panel/reservas/${id}`, 'PATCH', b)
    await cargar()
    if (!r.ok) setError(r.datos.error)
  }
  if (fuera) return <Entrar alEntrar={cargar} aviso={aviso} />
  if (!datos) return <p className="panel-espera" role="status">{error || 'Cargando el panel…'}</p>

  const hoy = dia(datos.ahora), rs = datos.reservas, sel = rs.find(r => r.id === abierta)
  const porInicio = [...rs].sort((a, b) => a.inicio.localeCompare(b.inicio))
  const grupos: [string, Reserva[], string][] = [
    ['Con retraso', rs.filter(r => atrasada(r, datos.ahora)), ''],
    ['Por confirmar', porInicio.filter(r => r.estado === 'pendiente'), 'No hay reservas esperando respuesta.'],
    ['Salen hoy', porInicio.filter(r => r.estado === 'confirmada' && dia(r.inicio) <= hoy), 'Hoy no sale ninguna máquina.'],
    ['Vuelven hoy', rs.filter(r => r.estado === 'entregada' && dia(r.fin) === hoy && !atrasada(r, datos.ahora)), 'Hoy no vuelve ninguna máquina.'],
  ]
  const mes = hoy.slice(0, 7), cobradas = rs.filter(r => r.pagado && r.pagado_en?.startsWith(mes))
  const cifras: [string | number, string][] = [
    [rs.filter(r => r.estado === 'pendiente').length, 'por confirmar'], [rs.filter(r => r.estado === 'entregada').length, 'máquinas fuera'],
    [rs.filter(r => r.fianza_estado === 'recibida').reduce((s, r) => s + r.fianza, 0) + ' €', 'en fianzas por devolver'], [cobradas.reduce((s, r) => s + r.total, 0) + ' €', 'cobrados este mes'],
  ]
  const fila = (r: Reserva) => <Fila key={r.id} r={r} ahora={datos.ahora} abrir={() => setAbierta(r.id)} accion={accion} />

  return <div className="panel">
    {aviso}
    <header><Logo nombre={NEGOCIO.nombre} /><h1>Panel</h1><button className="boton" onClick={() => setAlta(true)}>Añadir</button>
      <button className="enlace" onClick={async () => { await api('/api/panel/sesion', 'DELETE'); cargar() }}>Salir</button></header>
    {error && <p className="error" role="alert">{error} <button className="enlace" onClick={cargar}>Actualizar</button></p>}
    <dl className="cifras">{cifras.map(([n, t]) => <div key={t}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
    <div className="pestanas">{(['hoy', 'calendario', 'reservas'] as Vista[]).map(v => <button key={v} aria-pressed={vista === v} onClick={() => setVista(v)}>{v[0].toUpperCase() + v.slice(1)}</button>)}</div>
    {vista === 'hoy' && <div className="grupos">{grupos.map(([t, l, vacio]) => (l.length > 0 || vacio) && <section key={t} className={vacio ? '' : 'alerta'}><h2>{t}{l.length > 0 && ` (${l.length})`}</h2>{l.length ? l.map(fila) : <p className="nota">{vacio}</p>}</section>)}</div>}
    {vista === 'calendario' && <Cuadro datos={datos} abrir={setAbierta} />}
    {vista === 'reservas' && <Listado rs={rs} fila={fila} />}
    {sel && <Dialogo titulo={sel.estado === 'bloqueo' ? 'Máquina bloqueada' : sel.nombre} cerrar={() => setAbierta(null)}><Detalle key={sel.id} r={sel} rs={rs} accion={accion} /></Dialogo>}
    {alta && <Dialogo titulo="Añadir" cerrar={() => setAlta(false)}><Alta datos={datos} hecho={() => { setAlta(false); cargar() }} /></Dialogo>}
  </div>
}

function Entrar({ alEntrar, aviso }: { alEntrar: () => void; aviso?: React.ReactNode }) {
  const [c, setC] = useState(''), [e, setE] = useState('')
  return <form className="entrar" onSubmit={async ev => { ev.preventDefault(); const r = await api('/api/panel/sesion', 'POST', { contrasena: c }); r.ok ? alEntrar() : setE(r.datos.error) }}>
    <Logo nombre={NEGOCIO.nombre} /><h1>Panel de reservas</h1>{aviso}<Campo id="contrasena" etiqueta="Contraseña" error={e}><input id="contrasena" type="password" autoComplete="current-password" value={c} onChange={x => setC(x.target.value)} /></Campo><button className="boton grande">Entrar</button></form>
}

function Fila({ r, ahora, abrir, accion }: { r: Reserva; ahora: string; abrir: () => void; accion: (id: string, b: object) => void }) {
  const s = SIGUIENTE[r.estado]
  return <article className="fila-reserva"><button className="abrir" onClick={abrir}><b>{r.nombre || r.notas || 'Bloqueo'}</b>
    <span>{r.unidad}, {maquina(r.maquina)?.corto.toLowerCase()}{r.entrega && ', con entrega'}</span><span>{fechaCorta(r.inicio)} {hora(r.inicio)} → {fechaCorta(r.fin)} {hora(r.fin)}</span></button>
    <span className={'estado ' + r.estado}>{atrasada(r, ahora) ? 'Con retraso' : ESTADO[r.estado]}</span>
    {r.estado !== 'bloqueo' && <b className="importe">{r.total} €<small>{r.pagado ? 'cobrado' : 'sin cobrar'}</small></b>}
    {s && <button className="boton claro" onClick={() => accion(r.id, { accion: s[0] })}>{s[1]}</button>}</article>
}

function Listado({ rs, fila }: { rs: Reserva[]; fila: (r: Reserva) => React.ReactNode }) {
  const [q, setQ] = useState(''), [e, setE] = useState('')
  const n = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), cifras = q.replace(/\s/g, '')
  const l = rs.filter(r => (!e || r.estado === e) && (!q || n(`${r.nombre} ${r.codigo} ${r.unidad} ${r.notas}`).includes(n(q)) || (cifras && r.telefono.includes(cifras))))
  return <><div className="filtros"><Campo id="buscar" etiqueta="Buscar por nombre, teléfono o código"><input id="buscar" type="search" value={q} onChange={x => setQ(x.target.value)} /></Campo>
    <Campo id="filtro-estado" etiqueta="Estado"><select id="filtro-estado" value={e} onChange={x => setE(x.target.value)}><option value="">Todos</option>{Object.entries(ESTADO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo></div>
    {l.length ? l.slice(0, 200).map(fila) : <p className="nota">{rs.length ? 'Ninguna reserva coincide con la búsqueda.' : 'Aún no hay reservas.'}</p>}{l.length > 200 && <p className="nota">Se ven las 200 más recientes de {l.length}. Busca para afinar.</p>}</>
}

function Cuadro({ datos, abrir }: { datos: Datos; abrir: (id: string) => void }) {
  const [desde, setDesde] = useState(dia(datos.ahora))
  const N = 14, dias = Array.from({ length: N }, (_, i) => sumarDias(desde, i)), t0 = desde + 'T00:00', total = N * 1440
  const pos = (s: string) => Math.min(100, Math.max(0, minutosEntre(t0, s) / total * 100))
  return <><div className="mes"><button aria-label="Dos semanas antes" onClick={() => setDesde(sumarDias(desde, -N))}>‹</button><strong>{fechaCorta(desde)} al {fechaCorta(dias[N - 1])}</strong><button aria-label="Dos semanas después" onClick={() => setDesde(sumarDias(desde, N))}>›</button></div>
    <div className="cuadro" tabIndex={0} role="region" aria-label="Ocupación por máquina"><div className="cuadro-dentro">
      <div className="linea dias"><span />{<div>{dias.map(d => <span key={d} className={d === dia(datos.ahora) ? 'hoy' : ''}>{fechaCorta(d).split(' ')[0].replace(',', '')} {+d.slice(8)}</span>)}</div>}</div>
      {MAQUINAS.map(m => <div key={m.slug}><h2>{m.nombre}</h2>{datos.unidades.filter(u => u.maquina === m.slug).map(u => <div className="linea" key={u.id}><span>{u.id}</span><div>
        {datos.reservas.filter(r => r.unidad === u.id && (OCUPAN.includes(r.estado) || r.estado === 'devuelta') && r.fin > t0 && r.inicio < sumarDias(t0, N)).map(r =>
          <button key={r.id} className={'barra ' + (atrasada(r, datos.ahora) ? 'retraso' : r.estado)} style={{ left: pos(r.inicio) + '%', width: `calc(${pos(r.fin) - pos(r.inicio)}% - 2px)` }} title={`${r.nombre || r.notas || 'Bloqueo'}, ${ESTADO[r.estado].toLowerCase()}`} onClick={() => abrir(r.id)}>{r.nombre || r.notas || 'Bloqueo'}</button>)}</div></div>)}</div>)}
    </div></div>
    <p className="leyenda">{['pendiente', 'confirmada', 'entregada', 'devuelta', 'bloqueo'].map(e => <span key={e}><i className={'barra ' + e} />{ESTADO[e]}</span>)}</p></>
}

function Dialogo({ titulo, cerrar, children }: { titulo: string; cerrar: () => void; children: React.ReactNode }) {
  const abre = useCallback((d: HTMLDialogElement | null) => { if (d && !d.open) d.showModal() }, [])
  return <dialog ref={abre} onClose={cerrar} onClick={e => { if (e.target === e.currentTarget) cerrar() }}><div className="dialogo"><header><h2>{titulo}</h2><button className="enlace" onClick={cerrar}>Cerrar</button></header>{children}</div></dialog>
}

function Detalle({ r, rs, accion }: { r: Reserva; rs: Reserva[]; accion: (id: string, b: object) => void }) {
  const [notas, setNotas] = useState(r.notas), [seguro, setSeguro] = useState(false)
  const s = SIGUIENTE[r.estado], otras = r.telefono ? rs.filter(x => x.telefono === r.telefono && x.id !== r.id && x.estado === 'devuelta').length : 0
  const anulable = ['pendiente', 'confirmada', 'bloqueo'].includes(r.estado), bloqueo = r.estado === 'bloqueo'
  return <>
    <p><span className={'estado ' + r.estado}>{ESTADO[r.estado]}</span> <span className="nota">Código {r.codigo}</span></p>
    <dl><div><dt>Máquina</dt><dd>{r.unidad}, {maquina(r.maquina)?.nombre.toLowerCase()}</dd></div>
      <div><dt>Desde</dt><dd>{fechaLarga(r.inicio)}, {hora(r.inicio)}</dd></div><div><dt>Hasta</dt><dd>{fechaLarga(r.fin)}, {hora(r.fin)}</dd></div>
      {!bloqueo && <><div><dt>Teléfono</dt><dd><a href={`tel:${r.telefono}`}>{r.telefono}</a> · <a href={`https://wa.me/${r.telefono.slice(1)}`} target="_blank" rel="noreferrer">WhatsApp</a></dd></div>
        <div><dt>Entrega</dt><dd>{r.entrega ? r.direccion : 'La recoge'}</dd></div><div><dt>Historial</dt><dd>{otras ? `${otras} alquiler${otras > 1 ? 'es' : ''} anterior${otras > 1 ? 'es' : ''}` : 'Primer alquiler'}</dd></div></>}</dl>
    {!bloqueo && <div className="dinero"><label className="marca"><input id="cobrado" type="checkbox" checked={r.pagado} onChange={e => accion(r.id, { accion: 'pago', valor: e.target.checked })} />Alquiler cobrado: {r.total} €</label>
      <Campo id="fianza" etiqueta={`Fianza de ${r.fianza} €`}><select id="fianza" value={r.fianza_estado} onChange={e => accion(r.id, { accion: 'fianza', valor: e.target.value })}>{Object.entries(FIANZA_TXT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo></div>}
    <Campo id="notas" etiqueta="Notas"><textarea id="notas" rows={2} maxLength={500} value={notas} onChange={e => setNotas(e.target.value)} onBlur={() => notas !== r.notas && accion(r.id, { accion: 'notas', valor: notas })} /></Campo>
    <div className="fila">{s && <button className="boton" onClick={() => accion(r.id, { accion: s[0] })}>{s[1]}</button>}
      {anulable && (seguro ? <button className="boton peligro" onClick={() => accion(r.id, { accion: 'cancelar' })}>{bloqueo ? 'Sí, desbloquear' : 'Sí, cancelar la reserva'}</button> : <button className="boton claro" onClick={() => setSeguro(true)}>{bloqueo ? 'Desbloquear' : 'Cancelar reserva'}</button>)}</div>
  </>
}

function Alta({ datos, hecho }: { datos: Datos; hecho: () => void }) {
  const hoy = dia(datos.ahora)
  const [tipo, setTipo] = useState('reserva'), [er, setEr] = useState<Errores>({}), [enviando, setEnviando] = useState(false)
  const [d, setD] = useState({ maquina: 'limpiadora-sofas', fecha: sumarDias(hoy, 1), hora: 10, dias: 1, nombre: '', telefono: '', entrega: false, direccion: '', unidad: datos.unidades[0]?.id ?? '', desde: hoy, hasta: hoy, notas: '' })
  const v = (k: keyof typeof d) => ({ value: d[k] as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value }) })
  async function guardar(e: React.FormEvent) {
    e.preventDefault(); if (enviando) return
    setEnviando(true)
    const r = await api('/api/panel/reservas', 'POST', tipo === 'bloqueo' ? { tipo, unidad: d.unidad, desde: d.desde, hasta: d.hasta, notas: d.notas } : { ...d, inicio: d.fecha && conHora(d.fecha, +d.hora), dias: +d.dias })
    setEnviando(false); r.ok ? hecho() : setEr(r.datos.errores ?? { general: r.datos.error })
  }
  return <form onSubmit={guardar} noValidate><div className="opciones dos">{[['reserva', 'Reserva', 'Por teléfono o en mano'], ['bloqueo', 'Bloqueo', 'Avería o limpieza']].map(([k, t, x]) =>
    <label key={k}><input type="radio" name="tipo" id={'t-' + k} checked={tipo === k} onChange={() => { setTipo(k); setEr({}) }} /><span><b>{t}</b>{x}</span></label>)}</div>
    {tipo === 'reserva' ? <>
      <Campo id="a-maquina" etiqueta="Máquina"><select id="a-maquina" {...v('maquina')}>{MAQUINAS.map(m => <option key={m.slug} value={m.slug}>{m.nombre}</option>)}</select></Campo>
      <div className="tres"><Campo id="a-fecha" etiqueta="Día"><input id="a-fecha" type="date" min={hoy} {...v('fecha')} /></Campo><Campo id="a-hora" etiqueta="Hora"><select id="a-hora" {...v('hora')}>{HORAS.map(h => <option key={h} value={h}>{h}:00</option>)}</select></Campo><Campo id="a-dias" etiqueta="Días"><input id="a-dias" type="number" min={1} max={7} {...v('dias')} /></Campo></div>
      {(er.inicio || er.dias) && <p className="error">{er.inicio ?? er.dias}</p>}
      <Campo id="a-nombre" etiqueta="Nombre" error={er.nombre}><input id="a-nombre" {...v('nombre')} /></Campo><Campo id="a-telefono" etiqueta="Teléfono" error={er.telefono}><input id="a-telefono" type="tel" {...v('telefono')} /></Campo>
      <label className="marca"><input id="a-entrega" type="checkbox" checked={d.entrega} onChange={e => setD({ ...d, entrega: e.target.checked })} />Con entrega a domicilio</label>
      {d.entrega && <Campo id="a-direccion" etiqueta="Dirección" error={er.direccion}><input id="a-direccion" {...v('direccion')} /></Campo>}
    </> : <>
      <Campo id="a-unidad" etiqueta="Máquina" error={er.unidad}><select id="a-unidad" {...v('unidad')}>{datos.unidades.map(u => <option key={u.id} value={u.id}>{u.id}, {maquina(u.maquina)?.corto.toLowerCase()}</option>)}</select></Campo>
      <div className="tres"><Campo id="a-desde" etiqueta="Primer día"><input id="a-desde" type="date" {...v('desde')} /></Campo><Campo id="a-hasta" etiqueta="Último día"><input id="a-hasta" type="date" {...v('hasta')} /></Campo></div>
      {(er.desde || er.hasta) && <p className="error">{er.desde ?? er.hasta}</p>}</>}
    <Campo id="a-notas" etiqueta={tipo === 'bloqueo' ? 'Motivo' : 'Notas'}><input id="a-notas" {...v('notas')} /></Campo>
    {er.general && <p className="error" role="alert">{er.general}</p>}<button className="boton grande" disabled={enviando}>{tipo === 'bloqueo' ? 'Bloquear máquina' : 'Guardar reserva'}</button></form>
}
