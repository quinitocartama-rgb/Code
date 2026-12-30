// Sustituye al servidor en la demo: mismas reglas, datos inventados y solo en memoria.
import { MARGEN_MIN, HORAS_PENDIENTE } from '../lib/config.ts'
import { ahora, conHora, dia, sumarDias, sumarMin } from '../lib/fechas.ts'
import { OCUPAN, aplicarAccion, calcularTotal, unidadesLibres, validarBloqueo, validarReserva, type DatosReserva, type Disponibilidad, type Reserva } from '../lib/reglas.ts'
import type { Respuesta } from '../lib/api.ts'

const unidades = ([['SOF', 'limpiadora-sofas'], ['TAP', 'limpiadora-tapicerias'], ['HID', 'hidrolimpiadora']] as const).flatMap(([p, maquina]) => [1, 2, 3, 4, 5].map(n => ({ id: `${p}-${n}`, maquina })))
const codigo = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('')
let sesion = false, n = 0
const nueva = (x: Partial<Reserva>): Reserva => ({ id: String(++n), codigo: codigo(), unidad: '', maquina: '', inicio: '', fin: '', estado: 'confirmada', nombre: '', telefono: '', entrega: false, direccion: '', total: 0, pagado: false, pagado_en: null, fianza: 50, fianza_estado: 'no', notas: '', expira: null, creada: ahora(), ...x })
const libre = (r: Reserva) => r.estado === 'bloqueo' ? r.fin : sumarMin(r.fin, MARGEN_MIN)

const NOMBRES = ['Lucía Romero', 'Antonio Vega', 'Carmen Ruiz', 'Javier Molina', 'Rocío Peña', 'Manuel Ortiz', 'Elena Campos', 'Sergio Luque', 'Marta Gil', 'Paco Serrano', 'Nuria Bravo', 'Iván Reyes', 'Sara Pino', 'Diego Marín', 'Inma Torres', 'Rafa Conde']
const hoy = dia(ahora())
// [unidad, días desde hoy, hora, duración, estado, entrega]
const PLAN: [string, number, number, number, Reserva['estado'], boolean][] = [
  ['SOF-1', -1, 20, 1, 'entregada', true], ['SOF-2', -3, 10, 2, 'devuelta', false], ['SOF-1', 2, 10, 1, 'confirmada', false], ['SOF-2', 2, 9, 1, 'confirmada', true], ['SOF-3', 2, 11, 1, 'confirmada', false], ['SOF-4', 2, 9, 1, 'pendiente', false], ['SOF-5', 2, 10, 1, 'confirmada', false],
  ['SOF-1', 5, 17, 2, 'confirmada', true], ['SOF-3', 6, 10, 1, 'confirmada', false], ['TAP-1', 0, 20, 1, 'confirmada', false], ['TAP-2', 1, 12, 1, 'pendiente', true], ['TAP-3', 4, 9, 3, 'confirmada', false], ['TAP-1', -4, 10, 1, 'devuelta', false],
  ['HID-1', -1, 20, 2, 'entregada', false], ['HID-2', 3, 10, 2, 'confirmada', true], ['HID-3', 1, 18, 1, 'pendiente', false],
]
const reservas: Reserva[] = PLAN.map(([unidad, d, h, dias, estado, entrega], i) => {
  const maquina = unidades.find(u => u.id === unidad)!.maquina, inicio = conHora(sumarDias(hoy, d), h), fuera = estado === 'entregada' || estado === 'devuelta'
  return nueva({ unidad, maquina, inicio, fin: sumarDias(inicio, dias), estado, nombre: NOMBRES[i], telefono: `+3460000${String(100 + i).padStart(4, '0')}`, entrega, direccion: entrega ? 'Dirección de ejemplo, Málaga' : '',
    total: calcularTotal(maquina, dias, entrega), pagado: fuera, pagado_en: fuera ? inicio : null, fianza_estado: estado === 'entregada' ? 'recibida' : estado === 'devuelta' ? 'devuelta' : 'no', expira: estado === 'pendiente' ? sumarMin(ahora(), 600) : null })
})
reservas.push(nueva({ unidad: 'HID-5', maquina: 'hidrolimpiadora', inicio: hoy + 'T00:00', fin: sumarDias(hoy, 4) + 'T00:00', estado: 'bloqueo', notas: 'Cambio de manguera' }))

function disponibilidad(slug: string): Disponibilidad {
  const t = ahora()
  for (const r of reservas) if (r.estado === 'pendiente' && r.expira! <= t) r.estado = 'caducada'
  return { ahora: t, unidades: unidades.filter(u => u.maquina === slug).map(u => u.id), ocupaciones: reservas.filter(r => r.maquina === slug && OCUPAN.includes(r.estado)).map(r => ({ unidad: r.unidad, inicio: r.inicio, hasta: libre(r) })) }
}
function crear(d: DatosReserva, estado: 'pendiente' | 'confirmada') {
  const [unidad] = unidadesLibres(disponibilidad(d.maquina), d.inicio, d.dias)
  if (!unidad) return null
  const { dias: _, ...resto } = d, r = nueva({ ...resto, unidad, estado, expira: estado === 'pendiente' ? sumarMin(ahora(), HORAS_PENDIENTE * 60) : null })
  reservas.push(r); return r
}
const R = (estado: number, datos: any): Respuesta => ({ ok: estado < 300, estado, datos: structuredClone(datos) })
const NO = 'Esa máquina ya está ocupada en esas fechas.'

export async function api(ruta: string, metodo = 'GET', b?: any): Promise<Respuesta> {
  if (ruta.startsWith('/api/disponibilidad')) return R(200, disponibilidad(ruta.split('=')[1]))
  if (ruta === '/api/panel/sesion') { sesion = metodo === 'POST' && b.contrasena === 'demo'; return metodo === 'POST' && !sesion ? R(401, { error: 'Contraseña incorrecta.' }) : R(200, {}) }
  if (ruta === '/api/reservas') { const { errores, datos } = validarReserva(b, ahora()); if (!datos) return R(422, { errores }); const r = crear(datos, 'pendiente'); return r ? R(201, r) : R(409, { error: NO }) }
  if (!sesion) return R(401, { error: 'Entra con la contraseña.' })
  if (metodo === 'GET') { disponibilidad(''); return R(200, { ahora: ahora(), reservas: [...reservas].sort((x, y) => y.inicio.localeCompare(x.inicio)), unidades }) }
  if (metodo === 'PATCH') { const r = reservas.find(x => x.id === ruta.split('/').pop()), c = r && aplicarAccion(r, b, ahora()); return c ? R(200, Object.assign(r, c)) : R(409, { error: 'Ese cambio no se puede hacer.' }) }
  if (b.tipo === 'bloqueo') {
    const { errores, datos: d } = validarBloqueo(b); if (!d) return R(422, { errores })
    if (reservas.some(r => r.unidad === d.unidad && OCUPAN.includes(r.estado) && r.inicio < d.fin && d.inicio < libre(r))) return R(409, { error: NO })
    const r = nueva({ ...d, maquina: unidades.find(u => u.id === d.unidad)!.maquina, estado: 'bloqueo' }); reservas.push(r); return R(201, r)
  }
  const { errores, datos } = validarReserva(b, ahora()); if (!datos) return R(422, { errores })
  const r = crear(datos, 'confirmada'); return r ? R(201, r) : R(409, { error: NO })
}
