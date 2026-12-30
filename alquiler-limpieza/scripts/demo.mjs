// Empaqueta la web entera en un solo HTML para enseñarla sin servidor: demo/salida/index.html
import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const js = await build({
  entryPoints: ['demo/index.tsx'], bundle: true, write: false, format: 'iife', jsx: 'automatic', target: 'es2022', minify: true, charset: 'utf8', legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_SITE_URL': '""' },
  plugins: [{ name: 'demo', setup(b) {
    b.onResolve({ filter: /^next\/link$/ }, () => ({ path: resolve('demo/link.tsx') }))
    b.onResolve({ filter: /lib\/api\.ts$/ }, () => ({ path: resolve('demo/api.ts') }))
  } }],
})
let css = await readFile('app/globals.css', 'utf8')
for (const [f, n] of [['gabarito', 'Gabarito'], ['atkinson-hyperlegible-next', 'Atkinson Hyperlegible Next']]) {
  const b = await readFile(`node_modules/@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`, 'base64')
  css = `@font-face{font-family:'${n} Variable';font-weight:200 900;font-display:swap;src:url(data:font/woff2;base64,${b}) format('woff2')}\n` + css
}
css += '.panel>.nota{margin:14px 0 0}.barra-demo{background:#ffe08a;display:flex;justify-content:center;align-items:center;gap:4px 18px;padding:4px 16px;font-size:15px;flex-wrap:wrap;text-align:center}.barra-demo a{font-weight:700;padding:8px 0}'
await mkdir('demo/salida', { recursive: true })
await writeFile('demo/salida/index.html', `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Relimpio Málaga</title>
<meta name="claude:search" content="Demo navegable de una web de alquiler de máquinas de limpieza en Málaga. Se mira qué días hay máquinas libres en un calendario, se hace una reserva de 24 horas y se gestiona en un panel con cobros y fianzas. Fondo rosa intenso con un sofá ilustrado que se limpia al arrastrar.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="raiz"></div><script>${js.outputFiles[0].text.replace(/<\/script/g, '<\\/script')}</script></body></html>`)
console.log('demo/salida/index.html')
