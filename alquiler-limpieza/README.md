# Web de alquiler de máquinas de limpieza

Web pública, calendario de reservas y panel privado. «Relimpio», el logo, la fianza, el suplemento de entrega, el horario y las zonas son **provisionales**.

## Probarla en local
```
npm install
npm run dev        # http://localhost:3000 y http://localhost:3000/panel (contraseña: demo)
npm test
npm run demo       # la web en un solo HTML, con datos inventados: demo/salida/index.html
```
Sin configurar nada, las reservas se guardan en `.data/`.

## Qué se cambia y dónde
- `lib/config.ts`: nombre, teléfono, WhatsApp, precios, fianza, suplemento, horario, zonas, textos de máquinas y preguntas. Si cambias un precio, revisa también las frases que lo citan en ese mismo archivo.
- `lib/guias.ts`: las guías. Para añadir una, copia un bloque; el índice y el mapa del sitio se actualizan solos.
- `components/Dibujos.tsx` y `app/icon.svg`: logo.
- `db/schema.sql`: cuántas unidades hay. Para retirar una ya creada: `update unidades set activa = false where id = 'SOF-5'`.

## Publicarla
1. Crea un proyecto en Supabase (región de la UE) y copia la URL «Transaction pooler».
2. Copia `.env.example` a `.env.local`, rellena `DATABASE_URL` y ejecuta `npm run db:crear`.
3. En el alojamiento, define `DATABASE_URL`, `ADMIN_PASSWORD` (12 caracteres o más) y `NEXT_PUBLIC_SITE_URL`.
   Mientras falte `NEXT_PUBLIC_SITE_URL`, la web lleva `noindex` y Google no la muestra.

## Antes de abrir
- [ ] Nombre definitivo, dominio y comprobación en la OEPM
- [ ] Teléfono, WhatsApp, dirección y horario reales
- [ ] Datos del titular y revisión legal de condiciones y privacidad
- [ ] Fotos de las máquinas compradas
- [ ] Ficha de Google Business y Search Console

## Cómo funcionan las reservas
- Una reserva entra como «por confirmar» y se libera a las 12 horas si nadie la confirma.
- Entre dos clientes queda una hora para revisar la máquina.
- Postgres impide que dos reservas activas de una misma unidad se solapen (`sin_solapes`).
- Avisos por Telegram al entrar una reserva, sin datos del cliente: crea un bot con @BotFather, mételo en un grupo con los dos y define `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`. Sin esas variables no se avisa. Con `whatsapp` configurado, el cliente tiene además un botón para escribiros.
