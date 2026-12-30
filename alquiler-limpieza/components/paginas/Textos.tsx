import Link from 'next/link'
import { FIANZA, HORARIO_TEXTO, HORAS_PENDIENTE, NEGOCIO, SUPLEMENTO_ENTREGA, ZONAS, maquina } from '../../lib/config.ts'
import Reserva from '../Reserva.tsx'

const Texto = ({ titulo, entrada, children }: { titulo: string; entrada: string; children: React.ReactNode }) => <>
  <section className="ficha"><div className="ancho"><nav className="migas" aria-label="Migas"><Link href="/">Inicio</Link></nav><h1>{titulo}</h1><p className="entrada">{entrada}</p></div></section>
  <section className="banda"><div className="ancho prosa">{children}</div></section></>
const falta = (v: string, que: string) => v || `[${que}: pendiente]`

export const Reservar = () => <section className="banda rosa"><div className="ancho"><h1>Reserva tu máquina</h1><Reserva /></div></section>

export const Entrega = () => <Texto titulo="Alquiler de máquinas de limpieza a domicilio en Málaga" entrada={`Te llevamos la máquina y volvemos a por ella por ${SUPLEMENTO_ENTREGA} €. El suplemento cubre los dos viajes.`}>
  <h2>Dónde entregamos</h2><ul className="lista">{ZONAS.map(z => <li key={z}>{z}</li>)}</ul>
  <p>Si tu dirección queda fuera de estas zonas, puedes recoger la máquina sin suplemento.</p>
  <h2>Cómo va la entrega</h2><p>Al reservar, marca «Me la lleváis» y escribe tu dirección. Entregamos {HORARIO_TEXTO}. Cuando lleguemos, te enseñamos a usarla y pagas el alquiler y la fianza en efectivo.</p>
  <p>A las 24 horas volvemos, la revisamos contigo y te devolvemos los {FIANZA} € si está en perfecto estado.</p>
  <p><Link className="boton grande" href="/reservar">Reservar con entrega</Link></p></Texto>

export const Guia = () => { const m = maquina('limpiadora-sofas')!; return <Texto titulo="Cómo limpiar un sofá de tela en casa con máquina" entrada="Aspira en seco, prueba en una zona oculta, pulveriza agua con detergente y extráela al momento. Un sofá de tres plazas lleva entre una y dos horas, y suele tardar de 4 a 8 en secar.">
  <h2>Mira primero la etiqueta</h2><p>Muchos sofás llevan una letra que dice cómo se pueden limpiar:</p>
  <table className="precios"><tbody><tr><th scope="row">W</th><td>Admite limpieza con agua</td></tr><tr><th scope="row">WS</th><td>Admite agua o disolvente</td></tr><tr><th scope="row">S</th><td>Solo disolvente. No uses la máquina</td></tr><tr><th scope="row">X</th><td>Solo aspirado. No uses la máquina</td></tr></tbody></table>
  <p>Si no hay etiqueta, haz la prueba en una zona que no se vea y espera a que seque.</p>
  <h2>Paso a paso</h2><ol className="pasos">{m.pasos.map(([t, x]) => <li key={t}><b>{t}</b>{x}</li>)}</ol>
  <h2>Por qué salen cercos</h2><p>Casi siempre por mojar demasiado o por limpiar solo la mancha. Limpia el cojín entero, de costura a costura, y termina con varias pasadas solo de aspirado.</p>
  <h2>¿Alquilar la máquina o llamar a un profesional?</h2><p>Alquilarla compensa si tienes tiempo y varias cosas que limpiar: en Málaga cuesta {m.precio} € por 24 horas y puedes hacer el sofá, los colchones y las sillas. Llama a un profesional si la tela es delicada, de cuero o de mucho valor.</p>
  <p><Link className="boton grande" href="/maquinas/limpiadora-sofas">Alquilar la limpiadora de sofás</Link></p></Texto> }

export const Condiciones = () => <Texto titulo="Condiciones de alquiler" entrada="Borrador pendiente de revisión legal. No lo publiques sin que lo vea un profesional.">
  <h2>Quién alquila</h2><p>{falta(NEGOCIO.titular, 'Titular')}, NIF {falta(NEGOCIO.nif, 'NIF')}, {falta(NEGOCIO.direccion, 'Dirección')}.</p>
  <h2>Reserva y pago</h2><p>La reserva queda firme cuando la confirmamos. Si no la confirmamos en {HORAS_PENDIENTE} horas, o antes de la hora de inicio, se anula sola. El alquiler y la fianza se pagan en efectivo al recibir la máquina.</p>
  <h2>Duración</h2><p>El alquiler se cuenta por periodos de 24 horas desde la hora reservada. Si vas a retrasarte, avísanos antes: puede haber otra persona esperando la máquina.</p>
  <h2>Fianza</h2><p>La fianza es de {FIANZA} € por máquina. Se devuelve íntegra al terminar si la máquina vuelve completa y en perfecto estado, salvo el desgaste normal. Si hay daños o faltan piezas, se descuenta el coste justificado de la reparación.</p>
  <h2>Uso</h2><p>Usa la máquina siguiendo las instrucciones que te damos. Eres responsable de comprobar que la superficie admite este tipo de limpieza y de guardar la máquina con cuidado mientras la tengas.</p>
  <h2>Cancelación</h2><p>Puedes cancelar sin coste antes de recibir la máquina.</p></Texto>

export const Privacidad = () => <Texto titulo="Política de privacidad" entrada="Borrador pendiente de revisión legal. No lo publiques sin que lo vea un profesional.">
  <h2>Responsable</h2><p>{falta(NEGOCIO.titular, 'Titular')}, NIF {falta(NEGOCIO.nif, 'NIF')}. Contacto: {falta(NEGOCIO.email, 'Correo')}.</p>
  <h2>Qué datos usamos y para qué</h2><p>Tu nombre, tu teléfono y, si pides entrega, tu dirección. Los usamos para gestionar el alquiler. La base legal es el contrato que haces con nosotros al reservar. También guardamos la dirección IP durante un día aproximadamente para evitar abusos.</p>
  <h2>Cuánto tiempo los guardamos</h2><p>Mientras dure el alquiler y, después, el tiempo que exijan las obligaciones legales y fiscales.</p>
  <h2>Con quién los compartimos</h2><p>Con los proveedores que alojan la web y la base de datos: {falta('', 'Proveedores')}. No vendemos tus datos.</p>
  <h2>Tus derechos</h2><p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiéndonos. También puedes reclamar ante la Agencia Española de Protección de Datos.</p>
  <h2>Cookies</h2><p>La web pública no usa cookies de publicidad ni de análisis. El panel privado usa una cookie técnica para mantener la sesión.</p></Texto>
