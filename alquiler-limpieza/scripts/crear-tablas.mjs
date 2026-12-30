// Crea las tablas en la base de datos de DATABASE_URL. Se puede repetir sin perder datos.
import { readFile } from 'node:fs/promises'
import postgres from 'postgres'
if (!process.env.DATABASE_URL) { console.error('Falta DATABASE_URL en .env.local'); process.exit(1) }
const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, onnotice() {} })
await sql.unsafe(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'))
console.log('Tablas listas.')
await sql.end()
