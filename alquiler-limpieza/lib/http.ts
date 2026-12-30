export const json = (d: unknown, status = 200) => Response.json(d, { status, headers: { 'Cache-Control': 'no-store' } })
export const cuerpo = async (r: Request) => { try { return await r.json() } catch { return null } }
export const ip = (r: Request) => r.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
export const OCUPADA = 'Esa máquina acaba de ocuparse a esa hora. Elige otra hora u otro día.'
