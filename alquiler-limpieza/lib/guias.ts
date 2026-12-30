import { MAQUINAS, type Slug } from './config.ts'

export type Bloque = { h: string; p?: string[]; lista?: string[]; pasos?: [string, string][]; tabla?: [string, string][]; fuente?: [string, string] }
export type Guia = { slug: string; titulo: string; tituloSeo: string; descripcion: string; respuesta: string; maquina: Slug; fecha: string; bloques: Bloque[]; faq: [string, string][] }
const precio = (s: Slug) => MAQUINAS.find(m => m.slug === s)!.precio
const pasosDe = (s: Slug) => MAQUINAS.find(m => m.slug === s)!.pasos

export const GUIAS: Guia[] = [
  {
    slug: 'limpiar-sofa', titulo: 'Cómo limpiar un sofá de tela en casa con máquina', tituloSeo: 'Cómo limpiar un sofá de tela con máquina',
    descripcion: 'Qué telas admiten agua, los cuatro pasos para limpiar un sofá con máquina, cuánto tarda en secar y cómo evitar los cercos.',
    respuesta: 'Aspira en seco, prueba en una zona oculta, pulveriza agua con detergente y extráela al momento. Un sofá de tres plazas lleva entre una y dos horas, y suele tardar de 4 a 8 en secar.',
    maquina: 'limpiadora-sofas', fecha: '2026-12-30',
    bloques: [
      { h: 'Mira primero la etiqueta', p: ['Muchos sofás llevan una letra que dice cómo se pueden limpiar. Si no hay etiqueta, haz la prueba en una zona que no se vea y espera a que seque.'], tabla: [['W', 'Admite limpieza con agua'], ['WS', 'Admite agua o disolvente'], ['S', 'Solo disolvente. No uses la máquina'], ['X', 'Solo aspirado. No uses la máquina']] },
      { h: 'Paso a paso', pasos: pasosDe('limpiadora-sofas') },
      { h: 'Por qué salen cercos', p: ['Casi siempre por mojar demasiado o por limpiar solo la mancha. Limpia el cojín entero, de costura a costura, y termina con varias pasadas solo de aspirado.'] },
    ],
    faq: [['¿Se puede limpiar un sofá de cuero con esta máquina?', 'No. El cuero se limpia con productos propios y sin empaparlo.'], ['¿Qué detergente se usa?', 'Uno para máquinas de inyección y extracción, que hace poca espuma. Un jabón normal deja restos y atrae la suciedad.']],
  },
  {
    slug: 'alquilar-o-profesional', titulo: 'Limpiar el sofá: ¿alquilar una máquina o llamar a un profesional?', tituloSeo: 'Limpiar el sofá: ¿alquilar máquina o profesional?',
    descripcion: 'Comparamos lo que cuesta limpiar un sofá alquilando la máquina en Málaga y contratando a un profesional, y cuándo compensa cada opción.',
    respuesta: `Alquilar la máquina en Málaga cuesta ${precio('limpiadora-sofas')} € por 24 horas. Un profesional cobra de media unos 130 € por un sofá de tela de tres plazas. Alquilar compensa si tienes una tarde libre y una tela normal; el profesional, si la tela es delicada o no puedes hacerlo tú.`,
    maquina: 'limpiadora-sofas', fecha: '2026-12-30',
    bloques: [
      { h: 'Lo que cuesta cada opción', tabla: [['Máquina alquilada, 24 horas', `${precio('limpiadora-sofas')} €, más el detergente`], ['Profesional, sofá de tres plazas', 'Unos 130 € de media, entre 75 y 200 €'], ['Profesional, colchón de matrimonio', 'Unos 160 € de media']], fuente: ['Precios medios en España según Habitissimo, consultados en diciembre de 2026', 'https://www.habitissimo.es/presupuestos/limpieza-de-tapicerias'],
        p: ['Con la máquina pagas el día, no la pieza. En 24 horas te da tiempo a hacer el sofá, los colchones y las sillas por el mismo precio.'] },
      { h: 'Cuándo alquilar', lista: ['La etiqueta admite agua (W o WS)', 'Tienes varias cosas que limpiar', 'Puedes dedicarle unas horas y dejarlo secar', 'Es suciedad de uso: polvo, sudor, comida o mascotas'] },
      { h: 'Cuándo llamar a un profesional', lista: ['Es cuero, seda, terciopelo delicado o una pieza de valor', 'La etiqueta lleva una S o una X', 'Hay moho, o la espuma de dentro está empapada', 'No puedes agacharte ni mover los cojines con comodidad'] },
    ],
    faq: [['¿Queda igual que con un profesional?', 'En suciedad normal, el resultado puede ser muy bueno si haces las pasadas con calma. En manchas antiguas o telas difíciles, un profesional tiene más productos y experiencia.'], ['¿Y comprar una máquina?', 'Compensa si la vas a usar a menudo. Para una o dos limpiezas al año, alquilarla sale más barato y no ocupa sitio en casa.']],
  },
  {
    slug: 'limpiar-asientos-coche', titulo: 'Cómo limpiar los asientos del coche en casa', tituloSeo: 'Cómo limpiar los asientos del coche en casa',
    descripcion: 'Cómo limpiar los asientos de tela del coche con una limpiadora de tapicerías: preparación, pasos, manchas y secado sin malos olores.',
    respuesta: 'Aspira a fondo, trata las manchas, y limpia asiento por asiento pulverizando poco y aspirando hasta que el agua salga clara. Calcula entre dos y tres horas para los cinco asientos y deja el coche abierto a la sombra hasta que seque.',
    maquina: 'limpiadora-tapicerias', fecha: '2026-12-30',
    bloques: [
      { h: 'Antes de empezar', lista: ['Comprueba que son de tela: el cuero y la alcántara necesitan otros productos', 'Saca alfombrillas, sillas infantiles y todo lo suelto', 'Elige un día seco y empieza por la mañana', 'Mira en el manual si los asientos llevan calefacción o sensores, y qué limpieza admiten'] },
      { h: 'Paso a paso', pasos: pasosDe('limpiadora-tapicerias') },
      { h: 'Cuidado con la electricidad', p: ['Debajo de los asientos hay cables de airbags y cinturones. No mojes esa zona ni desconectes nada. En la tapicería, usa poca agua y muchas pasadas de aspirado.'] },
      { h: 'Que no huela a humedad', p: ['El mal olor aparece cuando el coche se cierra mojado. Deja las puertas abiertas a la sombra varias horas y toca las costuras antes de cerrarlo: es lo último que se seca.'] },
    ],
    faq: [['¿Puedo conducir con los asientos húmedos?', 'Es mejor esperar. Si no queda otra, pon una toalla seca y sigue ventilando después.'], ['¿Sirve para el techo del coche?', 'No lo recomendamos. La tela del techo va pegada y con agua se puede descolgar.']],
  },
  {
    slug: 'limpiar-colchon', titulo: 'Cómo limpiar un colchón con manchas', tituloSeo: 'Cómo limpiar un colchón con manchas',
    descripcion: 'Cómo quitar manchas de sudor, orina o sangre de un colchón, cuándo se puede usar una máquina con agua y cuánto hay que dejarlo secar.',
    respuesta: 'Aspira el colchón, trata cada mancha según lo que sea y pasa la máquina con muy poca agua, insistiendo en el aspirado. Hazlo por la mañana y no pongas las sábanas hasta que esté seco del todo. Si es viscoelástico o de látex, no uses la máquina de agua.',
    maquina: 'limpiadora-sofas', fecha: '2026-12-30',
    bloques: [
      { h: 'Qué colchones admiten la máquina', tabla: [['Muelles con tapizado de tela', 'Sí, con poca agua'], ['Viscoelástico o látex', 'No: absorbe el agua y tarda mucho en secar'], ['Funda desmontable', 'Quita la funda y lávala según su etiqueta']], p: ['Si no sabes de qué es, mira la etiqueta o las instrucciones del fabricante antes de mojarlo.'] },
      { h: 'Cada mancha, a su manera', tabla: [['Sudor', 'Agua tibia y detergente suave'], ['Orina', 'Producto enzimático, dejándolo actuar lo que diga el envase'], ['Sangre', 'Siempre agua fría: el calor la fija'], ['Bebidas', 'Absorbe primero con papel, sin frotar']] },
      { h: 'Paso a paso', pasos: [['Aspira las dos caras', 'Insiste en las costuras, donde se junta el polvo.'], ['Trata las manchas', 'Aplica el producto en un paño, no directamente sobre el colchón, y prueba antes en una esquina.'], ['Pasa la máquina con poca agua', 'Una pasada ligera mojando y tres o cuatro solo aspirando.'], ['Sécalo de pie', 'Apóyalo en la pared con la ventana abierta y un ventilador. Espera a que esté seco también por dentro.']] },
    ],
    faq: [['¿Cuánto tarda en secarse un colchón?', 'Cuenta con todo el día. Si por la noche notas humedad al apretar con la mano, no lo uses todavía.'], ['¿Se pueden mezclar productos para que limpie más?', 'No. Usa uno solo y aclara antes de cambiar. Nunca mezcles lejía con amoniaco, vinagre u otros limpiadores: produce gases tóxicos.']],
  },
  {
    slug: 'quitar-calima-terraza', titulo: 'Cómo quitar la calima de la terraza', tituloSeo: 'Cómo quitar la calima de la terraza',
    descripcion: 'Cómo limpiar el polvo de calima de suelos, muebles y toldos con hidrolimpiadora sin hacer barro ni gastar agua de más.',
    respuesta: 'Barre o aspira primero el polvo en seco y moja después. Si empiezas con agua, la calima se convierte en barro y mancha más. Con el polvo fuera, da una pasada con la hidrolimpiadora desde la pared hacia el desagüe.',
    maquina: 'hidrolimpiadora', fecha: '2026-12-30',
    bloques: [
      { h: 'Espera a que pase el episodio', p: ['Si todavía hay polvo en el aire, volverá a caer en unas horas. Cuando limpies en seco, ponte una mascarilla, sobre todo si tienes asma o alergia.'] },
      { h: 'Paso a paso', pasos: [['Recoge el polvo en seco', 'Barre despacio, sin levantarlo, o usa un aspirador.'], ['Limpia de arriba abajo', 'Barandillas y muebles primero, el suelo al final.'], ['Lava con la hidrolimpiadora', 'Empieza a un metro y acércate poco a poco. Trabaja hacia el desagüe.'], ['Recoge el agua sucia', 'Pasa un haragán o una fregona para que no deje velo al secar.']] },
      { h: 'Dónde bajar la presión', lista: ['Toldos y cojines: mejor manguera y cepillo suave', 'Juntas de baldosas viejas o sueltas', 'Cristales, enchufes, focos y aparatos de aire acondicionado: no apuntes', 'Pintura de fachada levantada'] },
      { h: 'El agua y los vecinos', p: ['Antes de baldear, consulta si tu ayuntamiento tiene restricciones por sequía. Si vives en un piso, comprueba que el agua no cae a la calle ni a la terraza de abajo.'] },
    ],
    faq: [['¿Vale para la barandilla de aluminio?', 'Sí, con boquilla de abanico y a cierta distancia. Quita antes el polvo para que no raye.'], ['¿Cuánto se tarda en una terraza normal?', 'Unas dos horas para una terraza de 20 metros cuadrados, contando con mover los muebles y barrer.']],
  },
  {
    slug: 'olor-mascota-sofa', titulo: 'Cómo quitar el olor a perro o gato del sofá', tituloSeo: 'Cómo quitar el olor a perro o gato del sofá',
    descripcion: 'Cómo eliminar el olor a mascota y a orina de un sofá de tela: pelo, producto enzimático, limpieza con máquina y secado.',
    respuesta: 'El olor está en el pelo, la grasa y, si la hay, la orina que ha entrado en el tejido. Aspira el pelo, usa un producto enzimático donde haya orina y limpia el sofá entero con una máquina que extraiga el agua. Los ambientadores solo lo tapan.',
    maquina: 'limpiadora-sofas', fecha: '2026-12-30',
    bloques: [
      { h: 'Paso a paso', pasos: [['Quita el pelo', 'Pasa un guante de goma húmedo por la tela y aspira. Mojado cuesta mucho más.'], ['Busca el origen', 'Huele los cojines uno a uno, también por debajo.'], ['Trata la orina', 'Aplica un producto enzimático y respeta el tiempo del envase. Prueba antes en una zona oculta.'], ['Limpia el sofá entero', 'Pulveriza y extrae cojín por cojín. Si solo limpias una zona, el olor se queda en el resto.'], ['Sécalo bien', 'Con ventanas abiertas o ventilador. Un sofá húmedo huele peor que antes.']] },
      { h: 'Lo que no funciona', lista: ['Agua muy caliente sobre la orina: puede fijar el olor', 'Lejía: decolora la tela y reacciona con la orina', 'Productos con amoniaco: su olor recuerda a la orina y el animal puede volver a marcar'] },
      { h: 'Si el olor vuelve', p: ['Probablemente la orina ha llegado a la espuma. Abre la funda y trata también el relleno, o cambia la espuma de ese cojín. Si tu gato orina a menudo en el sofá, consúltalo con el veterinario.'] },
    ],
    faq: [['¿El bicarbonato quita el olor?', 'Ayuda con olores ligeros: déjalo unas horas y aspíralo. Con orina no es suficiente.'], ['¿Cuándo puede volver a subirse la mascota?', 'Cuando el sofá esté completamente seco y no quede producto en la tela.']],
  },
]
export const guia = (slug: string) => GUIAS.find(g => g.slug === slug)

/** La misma guía en Markdown, para llevarla a un documento. */
export const aMarkdown = (g: Guia) => [`## ${g.titulo}`, g.respuesta, ...g.bloques.flatMap(b => [
  `### ${b.h}`, ...(b.p ?? []), ...(b.lista ? [b.lista.map(x => `- ${x}`).join('\n')] : []), ...(b.pasos ? [b.pasos.map(([t, x], i) => `${i + 1}. **${t}.** ${x}`).join('\n')] : []),
  ...(b.tabla ? [['| Caso | Qué hacer o qué cuesta |', '| --- | --- |', ...b.tabla.map(([a, c]) => `| ${a} | ${c} |`)].join('\n')] : []), ...(b.fuente ? [`Fuente: [${b.fuente[0]}](${b.fuente[1]})`] : [])]),
  '### Preguntas', ...g.faq.map(([q, r]) => `**${q}** ${r}`)].join('\n\n')
