// Las fechas se manejan como hora de pared de Málaga: 'AAAA-MM-DDTHH:MM', sin zona horaria.
const p = (n: number) => String(n).padStart(2, '0')
const aUtc = (s: string) => Date.parse((s.length === 10 ? s + 'T00:00' : s) + ':00Z')
const deUtc = (ms: number) => new Date(ms).toISOString().slice(0, 16)

export function ahora(d = new Date()) {
  const s = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(d)
  return s.replace(' ', 'T')
}
export const dia = (s: string) => s.slice(0, 10)
export const hora = (s: string) => s.slice(11, 16)
export const sumarMin = (s: string, min: number) => deUtc(aUtc(s) + min * 60000)
export const sumarDias = (s: string, n: number) => s.length === 10 ? sumarMin(s, n * 1440).slice(0, 10) : sumarMin(s, n * 1440)
export const minutosEntre = (a: string, b: string) => (aUtc(b) - aUtc(a)) / 60000
export const conHora = (d: string, h: number) => `${d}T${p(h)}:00`
export const fechaValida = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(s) && !Number.isNaN(aUtc(s)) && deUtc(aUtc(s)).startsWith(s.slice(0, 10))

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', ...o })
const largo = fmt({ weekday: 'long', day: 'numeric', month: 'long' }), corto = fmt({ weekday: 'short', day: 'numeric', month: 'short' }), mes = fmt({ month: 'long', year: 'numeric' })
export const fechaLarga = (s: string) => largo.format(aUtc(s))
export const fechaCorta = (s: string) => corto.format(aUtc(s))
export const nombreMes = (s: string) => mes.format(aUtc(s))

/** Semanas de lunes a domingo del mes de `d`; null en los huecos. */
export function semanasDelMes(d: string): (string | null)[] {
  const primero = d.slice(0, 8) + '01'
  const hueco = (new Date(aUtc(primero)).getUTCDay() + 6) % 7
  const celdas: (string | null)[] = Array(hueco).fill(null)
  for (let x = primero; x.slice(0, 7) === d.slice(0, 7); x = sumarDias(x, 1)) celdas.push(x)
  return celdas
}
export const mesSiguiente = (d: string, n: number) => {
  const [a, m] = d.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 10)
}
