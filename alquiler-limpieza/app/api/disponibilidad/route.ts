import { maquina } from '@/lib/config'
import { ahora } from '@/lib/fechas'
import { json } from '@/lib/http'
import { disponibilidad } from '@/lib/reservas'

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('maquina') ?? ''
  return maquina(slug) ? json(await disponibilidad(slug, ahora())) : json({ error: 'No existe esa máquina.' }, 404)
}
