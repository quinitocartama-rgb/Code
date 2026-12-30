import { after } from 'next/server'
import { avisar } from '@/lib/avisos'
import { ahora } from '@/lib/fechas'
import { OCUPADA, cuerpo, ip, json } from '@/lib/http'
import { validarReserva } from '@/lib/reglas'
import { crearReserva, dentroDelLimite, pendientesDe } from '@/lib/reservas'

export async function POST(req: Request) {
  const b = await cuerpo(req), t = ahora()
  if (b?.web) return json({ error: 'No se ha podido reservar.' }, 400) // campo trampa para robots
  const { errores, datos } = validarReserva(b, t)
  if (!datos) return json({ errores }, 422)
  if (!await dentroDelLimite('reserva', ip(req), 10, 60)) return json({ error: 'Has hecho muchas reservas seguidas. Prueba dentro de una hora.' }, 429)
  if (await pendientesDe(datos.telefono) >= 3) return json({ error: 'Ya tienes tres reservas sin confirmar con este teléfono. Espera a que te las confirmemos.' }, 429)
  const r = await crearReserva(datos, 'pendiente', t)
  if (!r) return json({ error: OCUPADA }, 409)
  after(() => avisar(r))
  return json({ codigo: r.codigo, inicio: r.inicio, fin: r.fin, total: r.total, fianza: r.fianza, maquina: r.maquina, entrega: r.entrega, expira: r.expira }, 201)
}
