export type Respuesta = { ok: boolean; estado: number; datos: any }
export async function api(ruta: string, metodo = 'GET', cuerpo?: unknown): Promise<Respuesta> {
  try {
    const r = await fetch(ruta, { method: metodo, headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined, body: cuerpo ? JSON.stringify(cuerpo) : undefined })
    return { ok: r.ok, estado: r.status, datos: await r.json().catch(() => ({ error: 'Algo ha fallado. Inténtalo de nuevo.' })) }
  } catch {
    return { ok: false, estado: 0, datos: { error: 'No hay conexión. Revisa internet e inténtalo de nuevo.' } }
  }
}
