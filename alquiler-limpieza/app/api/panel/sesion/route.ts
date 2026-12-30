import { cuerpo, ip, json } from '@/lib/http'
import { dentroDelLimite } from '@/lib/reservas'
import { abrirSesion, cerrarSesion, contrasenaCorrecta, panelConfigurado } from '@/lib/sesion'

export async function POST(req: Request) {
  if (!panelConfigurado()) return json({ error: 'El panel no está activado: falta una ADMIN_PASSWORD de 12 caracteres o más.' }, 503)
  const b = await cuerpo(req)
  if (!await dentroDelLimite('panel', ip(req), 10, 15)) return json({ error: 'Demasiados intentos. Espera 15 minutos.' }, 429)
  if (!contrasenaCorrecta(b?.contrasena)) return json({ error: 'Contraseña incorrecta.' }, 401)
  await abrirSesion()
  return json({ ok: true })
}
export async function DELETE() { await cerrarSesion(); return json({ ok: true }) }
