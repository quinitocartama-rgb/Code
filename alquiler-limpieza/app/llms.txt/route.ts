import { FAQ, FIANZA, HORARIO_TEXTO, MAQUINAS, NEGOCIO, SITE_URL, SUPLEMENTO_ENTREGA, ZONAS } from '@/lib/config'
import { GUIAS } from '@/lib/guias'
export const dynamic = 'force-static'
export const GET = () => new Response(`# ${NEGOCIO.nombre}

> Alquiler de máquinas de limpieza por 24 horas en Málaga. Reserva online y pago en efectivo.

- Fianza: ${FIANZA} €, se devuelve si la máquina vuelve en perfecto estado
- Entrega y recogida a domicilio: ${SUPLEMENTO_ENTREGA} €. Recogerla en persona: sin coste
- Zonas de entrega: ${ZONAS.join(', ')}
- Horario: ${HORARIO_TEXTO}

## Máquinas
${MAQUINAS.map(m => `- [${m.nombre}](${SITE_URL}/maquinas/${m.slug}): ${m.precio} € por 24 horas. ${m.sirve.join('; ')}.`).join('\n')}

## Guías
${GUIAS.map(g => `- [${g.titulo}](${SITE_URL}/guias/${g.slug}): ${g.respuesta}`).join('\n')}

## Preguntas frecuentes
${FAQ.map(([p, r]) => `### ${p}\n${r}`).join('\n\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
