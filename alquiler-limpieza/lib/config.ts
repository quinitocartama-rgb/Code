// TODO LO QUE CAMBIA DEL NEGOCIO ESTÁ AQUÍ: nombre, teléfono, precios, horario y zonas.
// Las unidades de cada máquina (5 + 5 + 5) están en db/schema.sql.

export const NEGOCIO = {
  nombre: 'Relimpio', // provisional
  telefono: '', // p. ej. '+34 600 000 000'. Vacío: no se muestra.
  whatsapp: '', // solo cifras con prefijo, p. ej. '34600000000'
  email: '',
  direccion: '', // punto de recogida
  ciudad: 'Málaga',
  // Datos del titular para los textos legales
  titular: '',
  nif: '',
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export const FIANZA = 50 // € por máquina
export const SUPLEMENTO_ENTREGA = 10 // €, llevarla y recogerla
export const HORAS = [9, 10, 11, 12, 13, 17, 18, 19, 20] // horas de recogida o entrega
export const HORARIO_TEXTO = 'de 9:00 a 13:00 y de 17:00 a 20:00, todos los días'
export const MARGEN_MIN = 60 // minutos para revisar la máquina entre dos clientes
export const MAX_DIAS = 7
export const DIAS_VISTA = 90 // con cuánta antelación se puede reservar
export const HORAS_PENDIENTE = 12 // una reserva sin confirmar se libera pasadas estas horas

export const ZONAS = ['Málaga capital', 'Torremolinos', 'Benalmádena', 'Rincón de la Victoria', 'Alhaurín de la Torre']

export type Slug = 'limpiadora-sofas' | 'limpiadora-tapicerias' | 'hidrolimpiadora'
export type Maquina = {
  slug: Slug; nombre: string; corto: string; precio: number
  h1: string; titulo: string; descripcion: string; entrada: string
  sirve: string[]; noSirve: string; pasos: [string, string][]; faq: [string, string][]
}

export const MAQUINAS: Maquina[] = [
  {
    slug: 'limpiadora-sofas', nombre: 'Limpiadora de sofás y colchones', corto: 'Sofás', precio: 25,
    h1: 'Alquiler de máquina para limpiar sofás en Málaga',
    titulo: 'Alquiler de máquina para limpiar sofás en Málaga',
    descripcion: 'Alquila por 24 horas una máquina de inyección y extracción para limpiar sofás y colchones en Málaga. 25 € al día, pago en efectivo y reserva online.',
    entrada: 'Pulveriza agua con detergente dentro del tejido y la aspira al momento, con la suciedad. Saca lo que un aspirador normal no alcanza.',
    sirve: ['Sofás y sillones de tela', 'Colchones y canapés tapizados', 'Cabeceros y pufs'],
    noSirve: 'No la uses en cuero, seda ni terciopelo delicado, ni en telas cuya etiqueta lleve una S o una X. Tampoco en colchones viscoelásticos o de látex.',
    pasos: [
      ['Aspira en seco', 'Quita migas, pelo y polvo, también entre los cojines.'],
      ['Prueba en una zona oculta', 'Moja un trozo que no se vea y espera a que seque. Si el color no cambia, adelante.'],
      ['Pulveriza y extrae', 'Una pasada mojando y dos o tres solo aspirando, despacio y en la misma dirección.'],
      ['Deja secar con aire', 'Abre ventanas o pon un ventilador. No te sientes hasta que esté seco del todo.'],
    ],
    faq: [
      ['¿Cuánto tarda en secarse el sofá?', 'Normalmente entre 4 y 8 horas. Depende del tejido, de la humedad del día y de cuántas pasadas de aspirado des al final.'],
      ['¿Me da tiempo a limpiar un sofá en 24 horas?', 'Sí. Un sofá de tres plazas suele llevar entre una y dos horas de trabajo, así que en un alquiler caben también los colchones.'],
    ],
  },
  {
    slug: 'limpiadora-tapicerias', nombre: 'Limpiadora de tapicerías y alfombras', corto: 'Tapicerías', precio: 20,
    h1: 'Alquiler de máquina para limpiar tapicerías en Málaga',
    titulo: 'Alquiler de máquina limpia tapicerías en Málaga',
    descripcion: 'Alquila por 24 horas una limpiadora de tapicerías para coche, sillas y alfombras en Málaga. 20 € al día, pago en efectivo y reserva online.',
    entrada: 'Compacta y con boquilla estrecha. Llega a los asientos del coche, a las sillas del comedor y a las manchas sueltas de la alfombra.',
    sirve: ['Asientos y moqueta del coche', 'Sillas de comedor y de oficina', 'Alfombras sintéticas y sus manchas'],
    noSirve: 'No la uses en cuero, alcántara ni alfombras de lana, seda o yute.',
    pasos: [
      ['Aspira a fondo', 'En el coche, echa los asientos hacia delante y hacia atrás para llegar a los raíles.'],
      ['Trata las manchas antes', 'Humedece la mancha con detergente y déjalo actuar unos minutos, sin que se seque.'],
      ['Ve por zonas pequeñas', 'Un asiento cada vez: pulveriza, frota con la boquilla y aspira hasta que salga agua clara.'],
      ['Ventila', 'Deja las puertas del coche abiertas a la sombra, o las sillas al aire, hasta que sequen.'],
    ],
    faq: [
      ['¿Sirve para limpiar los asientos del coche?', 'Sí, si son de tela. Para cuero hacen falta productos específicos y esta máquina no es adecuada.'],
      ['¿Qué diferencia hay con la limpiadora de sofás?', 'Esta es más pequeña y manejable, para superficies estrechas. La de sofás cubre más tela en cada pasada y conviene para piezas grandes.'],
    ],
  },
  {
    slug: 'hidrolimpiadora', nombre: 'Hidrolimpiadora a presión', corto: 'Hidrolimpiadora', precio: 25,
    h1: 'Alquiler de hidrolimpiadora en Málaga',
    titulo: 'Alquiler de hidrolimpiadora a presión en Málaga',
    descripcion: 'Alquila por 24 horas una hidrolimpiadora a presión en Málaga para terrazas, patios, fachadas y coches. 25 € al día, pago en efectivo y reserva online.',
    entrada: 'La máquina de agua a presión que mucha gente llama «una karcher». Levanta el verdín, el barro y la calima de los suelos de fuera.',
    sirve: ['Terrazas, patios y bordes de piscina', 'Muros y suelos de piedra u hormigón', 'Coches, motos, bicis y muebles de jardín'],
    noSirve: 'No apuntes a personas, animales, enchufes ni madera blanda, y no la uses en interiores.',
    pasos: [
      ['Despeja y barre', 'Retira macetas y muebles, y barre las hojas para que no atasquen el desagüe.'],
      ['Conecta el agua primero', 'Abre el grifo y aprieta la pistola hasta que salga sin aire. Después enciende la máquina.'],
      ['Empieza de lejos', 'Colócate a un metro y acércate poco a poco. En pintura de coche, no bajes de 30 centímetros.'],
      ['Trabaja hacia el desagüe', 'Pasadas largas y solapadas, siempre empujando el agua sucia hacia la salida.'],
    ],
    faq: [
      ['¿Qué necesito en casa para usarla?', 'Un grifo con toma para manguera y un enchufe normal con toma de tierra cerca de la zona.'],
      ['¿Puedo lavar el coche con ella?', 'Sí, a unos 30 centímetros o más y con boquilla de abanico. Evita juntas de puertas, pegatinas y pintura levantada.'],
    ],
  },
]
export const maquina = (slug: string) => MAQUINAS.find(m => m.slug === slug)

export const FAQ: [string, string][] = [
  ['¿Cuánto cuesta alquilar una máquina para limpiar sofás en Málaga?', `La limpiadora de sofás cuesta 25 € por 24 horas. La de tapicerías, 20 €, y la hidrolimpiadora, 25 €. Se añade una fianza de ${FIANZA} € que recuperas al devolver la máquina en perfecto estado.`],
  ['¿Cuándo empiezan a contar las 24 horas?', 'Desde la hora que elijas al reservar. Si la recoges el miércoles a las 10:00, la devuelves el jueves antes de las 10:00.'],
  ['¿Cómo se paga?', 'En efectivo, al recoger la máquina o al recibirla en casa. No pedimos tarjeta para reservar.'],
  ['¿Me la podéis llevar a casa?', `Sí. Llevarla y volver a por ella tiene un suplemento de ${SUPLEMENTO_ENTREGA} €. Recogerla tú no tiene coste.`],
  ['¿Cuándo me devolvéis la fianza?', 'En el momento de la devolución, después de comprobar que la máquina funciona y está completa.'],
  ['¿Puedo cancelar?', 'Sí, sin coste. Avísanos cuanto antes para que otra persona pueda usar ese día.'],
]
