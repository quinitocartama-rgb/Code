import { ahora } from '@/lib/fechas'
import { OCUPADA, cuerpo, json } from '@/lib/http'
import { validarBloqueo, validarReserva } from '@/lib/reglas'
import { crearBloqueo, crearReserva, listar } from '@/lib/reservas'
import { haySesion } from '@/lib/sesion'

export async function GET() {
  return await haySesion() ? json(await listar(ahora())) : json({ error: 'Entra con la contraseña.' }, 401)
}
export async function POST(req: Request) {
  if (!await haySesion()) return json({ error: 'Entra con la contraseña.' }, 401)
  const b = await cuerpo(req), t = ahora()
  if (b?.tipo === 'bloqueo') {
    const { errores, datos } = validarBloqueo(b)
    if (!datos) return json({ errores }, 422)
    const r = await crearBloqueo(datos, t)
    return r ? json(r, 201) : json({ error: 'Esa máquina ya tiene una reserva en esas fechas.' }, 409)
  }
  const { errores, datos } = validarReserva(b, t)
  if (!datos) return json({ errores }, 422)
  const r = await crearReserva(datos, 'confirmada', t)
  return r ? json(r, 201) : json({ error: OCUPADA }, 409)
}
