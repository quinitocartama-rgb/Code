import assert from 'node:assert/strict'
import { test } from 'node:test'
import { avisar } from '../lib/avisos.ts'
import { GUIAS } from '../lib/guias.ts'

const r = { codigo: 'ABC234', maquina: 'limpiadora-sofas', unidad: 'SOF-1', inicio: '2027-03-03T10:00', fin: '2027-03-04T10:00', entrega: true, total: 35, nombre: 'Ana Pérez', telefono: '+34612345678', direccion: 'Calle Larios 1' } as never
test('el aviso sale sin datos del cliente y no rompe nada si falla', async t => {
  assert.equal(await avisar(r), false)
  process.env.TELEGRAM_BOT_TOKEN = 'x'; process.env.TELEGRAM_CHAT_ID = '1'
  let cuerpo = ''
  t.mock.method(globalThis, 'fetch', async (_: string, o: RequestInit) => { cuerpo = String(o.body); return new Response('{}') })
  assert.equal(await avisar(r), true)
  assert.match(cuerpo, /ABC234/)
  assert.doesNotMatch(cuerpo, /Ana|612345678|Larios/)
  t.mock.method(console, 'error', () => {})
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('sin red') })
  assert.equal(await avisar(r), false)
})
test('títulos y descripciones caben en Google', () => {
  for (const g of GUIAS) { assert.ok(g.tituloSeo.length <= 60, g.slug); assert.ok(g.descripcion.length <= 160, g.slug) }
})
