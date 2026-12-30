import { randomInt } from 'node:crypto'
import { HORAS_PENDIENTE, MARGEN_MIN } from './config.ts'
import { consulta } from './db.ts'
import { sumarMin } from './fechas.ts'
import { OCUPAN, aplicarAccion, unidadesLibres, type Cambio, type DatosReserva, type Disponibilidad, type Reserva } from './reglas.ts'

const f = (c: string) => `to_char(r.${c}, 'YYYY-MM-DD"T"HH24:MI') as ${c}`
const COLUMNAS = `r.id::text as id, r.codigo, r.unidad, u.maquina, ${f('inicio')}, ${f('fin')}, r.estado, r.nombre, r.telefono, r.entrega, r.direccion,
  r.total, r.pagado, ${f('pagado_en')}, r.fianza, r.fianza_estado, r.notas, ${f('expira')}, ${f('creada')}`
const VIVAS = OCUPAN.map(e => `'${e}'`).join(',')

const caducar = (ahora: string) =>
  consulta(`update reservas set estado='caducada' where estado='pendiente' and expira <= $1::text::timestamp`, [ahora])

export async function disponibilidad(maquina: string, ahora: string): Promise<Disponibilidad> {
  await caducar(ahora)
  const [unidades, ocupaciones] = await Promise.all([
    consulta<{ id: string }>(`select id from unidades where maquina=$1 and activa order by id`, [maquina]),
    // Una máquina que no ha vuelto a su hora sigue ocupada mientras no se marque como devuelta.
    consulta<Disponibilidad['ocupaciones'][number]>(`select r.unidad, ${f('inicio')},
        to_char(case when r.estado='entregada' then greatest(r.libre_desde, $2::text::timestamp + interval '${MARGEN_MIN} minutes') else r.libre_desde end, 'YYYY-MM-DD"T"HH24:MI') as hasta
      from reservas r join unidades u on u.id=r.unidad
      where u.maquina=$1 and r.estado in (${VIVAS}) and (r.libre_desde > $2::text::timestamp or r.estado='entregada')`, [maquina, ahora]),
  ])
  return { ahora, unidades: unidades.map(u => u.id), ocupaciones }
}

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const codigo = () => Array.from({ length: 6 }, () => LETRAS[randomInt(LETRAS.length)]).join('')
const pgCodigo = (e: unknown) => (e as { code?: string })?.code

async function insertar(v: Partial<Reserva> & Pick<Reserva, 'unidad' | 'inicio' | 'fin' | 'estado'>, libreDesde: string, ahora: string) {
  const [{ id }] = await consulta<{ id: string }>(
    `insert into reservas (codigo, unidad, inicio, fin, libre_desde, estado, nombre, telefono, entrega, direccion, total, fianza, notas, expira, creada)
     values ($1,$2,$3::text::timestamp,$4::text::timestamp,$5::text::timestamp,$6,$7,$8,$9,$10,$11,$12,$13,$14::text::timestamp,$15::text::timestamp) returning id::text as id`,
    [codigo(), v.unidad, v.inicio, v.fin, libreDesde, v.estado, v.nombre ?? '', v.telefono ?? '', v.entrega ?? false, v.direccion ?? '',
      v.total ?? 0, v.fianza ?? 0, v.notas ?? '', v.expira ?? null, ahora])
  return (await leer(id))!
}

/** Asigna una unidad libre. Si otra persona se adelanta, la base de datos lo rechaza y se prueba la siguiente. */
export async function crearReserva(d: DatosReserva, estado: 'pendiente' | 'confirmada', ahora: string): Promise<Reserva | null> {
  const limite = sumarMin(ahora, HORAS_PENDIENTE * 60)
  // Nunca se retiene más allá de la propia hora de recogida.
  const expira = estado === 'pendiente' ? (limite < d.inicio ? limite : d.inicio) : null
  for (const unidad of unidadesLibres(await disponibilidad(d.maquina, ahora), d.inicio, d.dias)) {
    try {
      return await insertar({ ...d, unidad, estado, expira }, sumarMin(d.fin, MARGEN_MIN), ahora)
    } catch (e) {
      if (pgCodigo(e) !== '23P01') throw e
    }
  }
  return null
}

export async function crearBloqueo(d: { unidad: string; inicio: string; fin: string; notas: string }, ahora: string): Promise<Reserva | null> {
  await caducar(ahora)
  try {
    return await insertar({ ...d, estado: 'bloqueo' }, d.fin, ahora)
  } catch (e) {
    if (['23P01', '23503'].includes(pgCodigo(e) ?? '')) return null
    throw e
  }
}

export const pendientesDe = async (telefono: string) =>
  (await consulta<{ n: number }>(`select count(*)::int as n from reservas where telefono=$1 and estado='pendiente'`, [telefono]))[0].n

const leer = async (id: string) =>
  (await consulta<Reserva>(`select ${COLUMNAS} from reservas r join unidades u on u.id=r.unidad where r.id=$1::text::uuid`, [id]))[0] as Reserva | undefined

export async function listar(ahora: string) {
  await caducar(ahora)
  const [reservas, unidades] = await Promise.all([
    consulta<Reserva>(`select ${COLUMNAS} from reservas r join unidades u on u.id=r.unidad order by r.inicio desc limit 2000`),
    consulta<{ id: string; maquina: string }>(`select id, maquina from unidades where activa order by maquina, id`),
  ])
  return { ahora, reservas, unidades }
}

export async function cambiar(id: string, accion: unknown, ahora: string): Promise<Reserva | null> {
  await caducar(ahora)
  const r = await leer(id)
  const c: Cambio | null = r ? aplicarAccion(r, accion, ahora) : null
  if (!r || !c) return null
  const n = { ...r, ...c }
  // `estado=$2` evita pisar un cambio hecho a la vez desde otro móvil.
  const filas = await consulta(
    `update reservas set estado=$3, expira=$4::text::timestamp, pagado=$5, pagado_en=$6::text::timestamp, fianza_estado=$7, notas=$8 where id=$1::text::uuid and estado=$2 returning id`,
    [id, r.estado, n.estado, n.expira, n.pagado, n.pagado_en, n.fianza_estado, n.notas])
  return filas.length ? (await leer(id))! : null
}

/** Cuenta el intento y dice si esa conexión sigue dentro del límite. */
export async function dentroDelLimite(tipo: string, ip: string, max: number, minutos: number) {
  await consulta(`delete from intentos where momento < now() - interval '1 day'`)
  await consulta(`insert into intentos (tipo, ip) values ($1, $2)`, [tipo, ip])
  const [{ n }] = await consulta<{ n: number }>(`select count(*)::int as n from intentos where tipo=$1 and ip=$2 and momento > now() - make_interval(mins => $3::int)`, [tipo, ip, minutos])
  return n <= max
}
