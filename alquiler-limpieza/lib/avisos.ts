import { SITE_URL, maquina } from './config.ts'
import { fechaCorta, hora } from './fechas.ts'
import type { Reserva } from './reglas.ts'

/** Sin nombre, teléfono ni dirección: los datos del cliente no salen del panel. */
export const textoAviso = (r: Reserva) =>
  `Nueva reserva ${r.codigo}\n${maquina(r.maquina)?.nombre} (${r.unidad})\n${fechaCorta(r.inicio)} ${hora(r.inicio)} a ${fechaCorta(r.fin)} ${hora(r.fin)}\n${r.entrega ? 'Con entrega' : 'La recoge'}, ${r.total} €\nConfírmala en ${SITE_URL}/panel`

/** Avisa por Telegram si está configurado. Si falla, la reserva ya está guardada: solo se anota. */
export async function avisar(r: Reserva) {
  const { TELEGRAM_BOT_TOKEN: bot, TELEGRAM_CHAT_ID: chat } = process.env
  if (!bot || !chat) return false
  try {
    const res = await fetch(`https://api.telegram.org/bot${bot}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ chat_id: chat, text: textoAviso(r) }),
    })
    if (!res.ok) console.error('El aviso de Telegram no ha salido. Código', res.status)
    return res.ok
  } catch { console.error('El aviso de Telegram no ha salido.'); return false }
}
