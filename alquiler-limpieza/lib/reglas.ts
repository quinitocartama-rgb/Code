// Reglas del alquiler. Las usan el servidor, el navegador y la demo.
import { DIAS_VISTA, FIANZA, HORAS, MARGEN_MIN, MAX_DIAS, SUPLEMENTO_ENTREGA, maquina } from './config.ts'
import { conHora, dia, fechaValida, sumarDias, sumarMin } from './fechas.ts'

export type Estado = 'pendiente' | 'confirmada' | 'entregada' | 'devuelta' | 'cancelada' | 'caducada' | 'bloqueo'
export type Fianza = 'no' | 'recibida' | 'devuelta' | 'retenida'
export type Reserva = {
  id: string; codigo: string; unidad: string; maquina: string; inicio: string; fin: string; estado: Estado
  nombre: string; telefono: string; entrega: boolean; direccion: string
  total: number; pagado: boolean; pagado_en: string | null; fianza: number; fianza_estado: Fianza
  notas: string; expira: string | null; creada: string
}
/** `hasta` incluye el margen de revisión. No lleva datos del cliente: se envía al navegador. */
export type Ocupacion = { unidad: string; inicio: string; hasta: string }
export type Disponibilidad = { ahora: string; unidades: string[]; ocupaciones: Ocupacion[] }

export const OCUPAN: Estado[] = ['pendiente', 'confirmada', 'entregada', 'bloqueo']

export function unidadesLibres(d: Disponibilidad, inicio: string, dias: number) {
  const hasta = sumarMin(sumarDias(inicio, dias), MARGEN_MIN)
  return d.unidades.filter(u => !d.ocupaciones.some(o => o.unidad === u && o.inicio < hasta && inicio < o.hasta))
}
export function horasLibres(d: Disponibilidad, fecha: string, dias: number) {
  const tope = sumarDias(dia(d.ahora), DIAS_VISTA)
  return HORAS.map(h => {
    const inicio = conHora(fecha, h)
    return { hora: h, libres: inicio <= d.ahora || fecha > tope ? 0 : unidadesLibres(d, inicio, dias).length }
  })
}

export const calcularTotal = (slug: string, dias: number, entrega: boolean) =>
  (maquina(slug)?.precio ?? 0) * dias + (entrega ? SUPLEMENTO_ENTREGA : 0)

const texto = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max) : ''
export function normalizarTelefono(v: unknown) {
  const t = texto(v, 30).replace(/[\s().-]/g, '').replace(/^00/, '+')
  if (/^[6-9]\d{8}$/.test(t)) return '+34' + t
  return /^\+[1-9]\d{7,14}$/.test(t) && !(t.startsWith('+34') && !/^\+34[6-9]\d{8}$/.test(t)) ? t : ''
}

export type DatosReserva = Pick<Reserva, 'maquina' | 'inicio' | 'fin' | 'nombre' | 'telefono' | 'entrega' | 'direccion' | 'total' | 'fianza' | 'notas'> & { dias: number }
export type Errores = Record<string, string>

export function validarReserva(b: any, ahora: string): { errores: Errores; datos?: DatosReserva } {
  const errores: Errores = {}
  const dias = Number(b?.dias), inicio = b?.inicio, entrega = b?.entrega === true
  const nombre = texto(b?.nombre, 80), telefono = normalizarTelefono(b?.telefono), direccion = texto(b?.direccion, 200)
  if (!maquina(b?.maquina)) errores.maquina = 'Elige una máquina.'
  if (!Number.isInteger(dias) || dias < 1 || dias > MAX_DIAS) errores.dias = `Elige entre 1 y ${MAX_DIAS} días.`
  if (!fechaValida(inicio) || inicio.length !== 16 || !HORAS.some(h => conHora(dia(inicio), h) === inicio)) errores.inicio = 'Elige un día y una hora.'
  else if (inicio <= ahora) errores.inicio = 'Esa hora ya ha pasado. Elige otra.'
  else if (dia(inicio) > sumarDias(dia(ahora), DIAS_VISTA)) errores.inicio = `Solo se puede reservar con ${DIAS_VISTA} días de antelación.`
  if (nombre.length < 2) errores.nombre = 'Escribe tu nombre.'
  if (!telefono) errores.telefono = 'Escribe un teléfono válido, por ejemplo 612 345 678.'
  if (entrega && direccion.length < 6) errores.direccion = 'Escribe la dirección de entrega.'
  if (Object.keys(errores).length) return { errores }
  return { errores, datos: {
    maquina: b.maquina, dias, inicio, fin: sumarDias(inicio, dias), nombre, telefono, entrega, direccion: entrega ? direccion : '',
    total: calcularTotal(b.maquina, dias, entrega), fianza: FIANZA, notas: texto(b?.notas, 500),
  } }
}

export function validarBloqueo(b: any): { errores: Errores; datos?: { unidad: string; inicio: string; fin: string; notas: string } } {
  if (typeof b?.unidad !== 'string' || !b.unidad) return { errores: { unidad: 'Elige una máquina.' } }
  if (!fechaValida(b.desde) || !fechaValida(b.hasta) || dia(b.hasta) < dia(b.desde)) return { errores: { desde: 'Revisa las fechas: la última no puede ser anterior a la primera.' } }
  if (sumarDias(dia(b.desde), 366) < dia(b.hasta)) return { errores: { hasta: 'El bloqueo no puede pasar de un año.' } }
  return { errores: {}, datos: { unidad: b.unidad, inicio: dia(b.desde) + 'T00:00', fin: sumarDias(dia(b.hasta), 1) + 'T00:00', notas: texto(b.notas, 500) } }
}

const PASOS: Record<string, { de: Estado[]; a: Estado }> = {
  confirmar: { de: ['pendiente'], a: 'confirmada' },
  entregar: { de: ['confirmada'], a: 'entregada' },
  devolver: { de: ['entregada'], a: 'devuelta' },
  cancelar: { de: ['pendiente', 'confirmada', 'bloqueo'], a: 'cancelada' },
}
export type Cambio = Partial<Pick<Reserva, 'estado' | 'expira' | 'pagado' | 'pagado_en' | 'fianza_estado' | 'notas'>>
/** Devuelve lo que hay que cambiar en la reserva, o null si la acción no procede. */
export function aplicarAccion(r: Reserva, b: any, ahora: string): Cambio | null {
  const paso = Object.hasOwn(PASOS, b?.accion) ? PASOS[b.accion] : null
  if (paso) return paso.de.includes(r.estado) ? { estado: paso.a, expira: null } : null
  if (r.estado === 'bloqueo' && b?.accion !== 'notas') return null
  if (b?.accion === 'pago' && typeof b.valor === 'boolean') return { pagado: b.valor, pagado_en: b.valor ? ahora : null }
  if (b?.accion === 'fianza' && ['no', 'recibida', 'devuelta', 'retenida'].includes(b.valor)) return { fianza_estado: b.valor }
  if (b?.accion === 'notas') return { notas: texto(b.valor, 500) }
  return null
}
export const atrasada = (r: Reserva, ahora: string) => r.estado === 'entregada' && r.fin < ahora
