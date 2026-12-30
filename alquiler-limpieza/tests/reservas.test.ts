import assert from 'node:assert/strict'
import { test } from 'node:test'
process.env.PGLITE_DIR = 'memory://'
const { ahora, semanasDelMes, fechaValida } = await import('../lib/fechas.ts')
const { validarReserva, normalizarTelefono, horasLibres, unidadesLibres } = await import('../lib/reglas.ts')
const { crearReserva, crearBloqueo, disponibilidad, cambiar, listar } = await import('../lib/reservas.ts')
const { consulta } = await import('../lib/db.ts')

const T = '2027-03-01T08:00'
const pide = (x = {}) => validarReserva({ maquina: 'limpiadora-sofas', inicio: '2027-03-03T10:00', dias: 1, entrega: false, nombre: 'Ana', telefono: '612 345 678', ...x }, T)
const limpia = () => consulta('delete from reservas')

test('hora de Málaga en verano y en invierno', () => {
  assert.equal(ahora(new Date('2027-07-01T22:30:00Z')), '2027-07-02T00:30')
  assert.equal(ahora(new Date('2027-01-01T22:30:00Z')), '2027-01-01T23:30')
  assert.equal(semanasDelMes('2027-03-10').length, 31) // el 1 de marzo de 2027 es lunes
  assert.equal(fechaValida('2027-02-30'), false)
})
test('validación y precio', () => {
  assert.equal(pide().datos!.total, 25)
  assert.equal(pide({ dias: 2, entrega: true, direccion: 'Calle Larios 1' }).datos!.total, 60)
  assert.ok(pide({ entrega: true }).errores.direccion)
  assert.ok(pide({ inicio: '2027-02-28T10:00' }).errores.inicio)
  assert.ok(pide({ inicio: '2027-03-03T15:00' }).errores.inicio)
  assert.ok(pide({ telefono: '123' }).errores.telefono)
  assert.equal(normalizarTelefono('0034 612-345-678'), '+34612345678')
})
test('diez personas a la vez, cinco máquinas: entran cinco', async () => {
  await limpia()
  const r = await Promise.all(Array.from({ length: 10 }, () => crearReserva(pide().datos!, 'pendiente', T)))
  assert.equal(r.filter(Boolean).length, 5)
  assert.equal(new Set(r.filter(Boolean).map(x => x!.unidad)).size, 5)
  const d = await disponibilidad('limpiadora-sofas', T)
  assert.ok(horasLibres(d, '2027-03-03', 1).every(h => h.libres === 0)) // tarde: siguen fuera; mañana: chocarían
  assert.equal(unidadesLibres(d, '2027-03-04T10:00', 1).length, 0) // falta la hora de revisión
  assert.equal(unidadesLibres(d, '2027-03-04T11:00', 1).length, 5)
  assert.equal((await disponibilidad('hidrolimpiadora', T)).ocupaciones.length, 0)
})
test('la base de datos rechaza el solape aunque falle el resto', async () => {
  await limpia()
  const r = (await crearReserva(pide().datos!, 'confirmada', T))!
  assert.equal(await crearBloqueo({ unidad: r.unidad, inicio: '2027-03-03T00:00', fin: '2027-03-04T00:00', notas: '' }, T), null)
  assert.ok(await crearBloqueo({ unidad: r.unidad, inicio: '2027-03-05T00:00', fin: '2027-03-06T00:00', notas: 'avería' }, T))
})
test('lo no confirmado se libera; lo confirmado no', async () => {
  await limpia()
  const a = (await crearReserva(pide().datos!, 'pendiente', T))!, b = (await crearReserva(pide().datos!, 'pendiente', T))!
  await cambiar(b.id, { accion: 'confirmar' }, T)
  assert.equal((await disponibilidad('limpiadora-sofas', '2027-03-01T19:59')).ocupaciones.length, 2)
  assert.equal((await disponibilidad('limpiadora-sofas', '2027-03-01T20:00')).ocupaciones.length, 1)
  assert.equal(await cambiar(a.id, { accion: 'confirmar' }, '2027-03-01T20:00'), null)
})
test('ciclo completo, cobro y retraso', async () => {
  await limpia()
  const { id } = (await crearReserva(pide().datos!, 'pendiente', T))!
  assert.equal(await cambiar(id, { accion: 'devolver' }, T), null)
  await cambiar(id, { accion: 'confirmar' }, T)
  await cambiar(id, { accion: 'entregar' }, T)
  assert.equal((await cambiar(id, { accion: 'pago', valor: true }, T))!.pagado_en, T)
  assert.equal((await cambiar(id, { accion: 'fianza', valor: 'recibida' }, T))!.fianza_estado, 'recibida')
  const tarde = '2027-03-04T18:00' // tenía que volver a las 10:00
  assert.equal(unidadesLibres(await disponibilidad('limpiadora-sofas', tarde), tarde, 1).length, 4)
  await cambiar(id, { accion: 'devolver' }, tarde)
  assert.equal(unidadesLibres(await disponibilidad('limpiadora-sofas', tarde), tarde, 1).length, 5)
  assert.equal((await listar(tarde)).reservas[0].estado, 'devuelta')
})
