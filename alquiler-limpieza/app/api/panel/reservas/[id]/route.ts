import { ahora } from '@/lib/fechas'
import { cuerpo, json } from '@/lib/http'
import { cambiar } from '@/lib/reservas'
import { haySesion } from '@/lib/sesion'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await haySesion()) return json({ error: 'Entra con la contraseña.' }, 401)
  const { id } = await params
  const r = /^[0-9a-f-]{36}$/.test(id) ? await cambiar(id, await cuerpo(req), ahora()) : null
  return r ? json(r) : json({ error: 'La reserva ha cambiado mientras tanto. Actualiza el panel.' }, 409)
}
