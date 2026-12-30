import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

type Consulta = <T = any>(sql: string, valores?: unknown[]) => Promise<T[]>
const g = globalThis as unknown as { __db?: Promise<Consulta> }

async function conectar(): Promise<Consulta> {
  const url = process.env.DATABASE_URL
  if (url) {
    const { default: postgres } = await import('postgres')
    const sql = postgres(url, { prepare: false, max: 5, idle_timeout: 20 })
    return async (q, v = []) => [...await sql.unsafe(q, v as never[])] as never
  }
  if (process.env.VERCEL) throw new Error('Falta DATABASE_URL: sin ella las reservas se perderían.')
  // En local, sin configurar nada: Postgres embebido, guardado en .data/
  const { PGlite } = await import('@electric-sql/pglite')
  const { btree_gist } = await import('@electric-sql/pglite/contrib/btree_gist')
  const destino = process.env.PGLITE_DIR ?? '.data'
  const db = await PGlite.create(destino, { extensions: { btree_gist } })
  await db.exec(await readFile(join(process.cwd(), 'db/schema.sql'), 'utf8'))
  return async (q, v = []) => (await db.query(q, v as never[])).rows as never
}

export const consulta: Consulta = async (sql, valores) => {
  g.__db ??= conectar().catch(e => { g.__db = undefined; throw e })
  return (await g.__db)(sql, valores)
}
