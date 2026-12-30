import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE = 'panel', DURACION = 30 * 86400
function clave() {
  const c = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'demo')
  if (process.env.NODE_ENV === 'production' && c.length < 12) return null // sin contraseña seria, el panel no abre
  return c
}
const firma = (texto: string, c: string) => createHmac('sha256', 'panel:' + c).update(texto).digest('hex')
const igual = (a: string, b: string) => timingSafeEqual(Buffer.from(firma(a, 'x')), Buffer.from(firma(b, 'x')))

export const panelConfigurado = () => clave() !== null
export const contrasenaCorrecta = (v: unknown) => { const c = clave(); return c !== null && typeof v === 'string' && igual(v, c) }

export async function abrirSesion() {
  const vence = String(Math.floor(Date.now() / 1000) + DURACION);
  (await cookies()).set(COOKIE, `${vence}.${firma(vence, clave()!)}`, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DURACION })
}
export const cerrarSesion = async () => { (await cookies()).delete(COOKIE) }
export async function haySesion() {
  const c = clave(), [vence, f] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  return c !== null && !!f && Number(vence) > Date.now() / 1000 && igual(f, firma(vence, c))
}
