import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Marco from '../components/Marco.tsx'
import Panel from '../components/Panel.tsx'
import Inicio from '../components/paginas/Inicio.tsx'
import PaginaMaquina from '../components/paginas/PaginaMaquina.tsx'
import { Condiciones, Entrega, Privacidad, Reservar } from '../components/paginas/Textos.tsx'
import { IndiceGuias, PaginaGuia } from '../components/paginas/Guias.tsx'
import { GUIAS } from '../lib/guias.ts'
import { MAQUINAS } from '../lib/config.ts'

const paginas: Record<string, React.ReactNode> = {
  inicio: <Inicio />, reservar: <Reservar />, entrega: <Entrega />, guias: <IndiceGuias />, condiciones: <Condiciones />, privacidad: <Privacidad />,
  panel: <Panel aviso={<p className="nota">Clientes inventados. La contraseña de la demo es «demo».</p>} />,
  ...Object.fromEntries(GUIAS.map(g => [g.slug, <PaginaGuia key={g.slug} g={g} />])),
  ...Object.fromEntries(MAQUINAS.map(m => [m.slug, <PaginaMaquina key={m.slug} m={m} />])),
}
const actual = () => { const h = location.hash.slice(1); return h in paginas ? h : null }
function Demo() {
  const [p, setP] = useState(actual() ?? 'inicio')
  useEffect(() => { const f = () => { const n = actual() ?? (location.hash ? null : 'inicio'); if (n) { setP(n); scrollTo(0, 0) } }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return <><div className="barra-demo"><span>Demo con datos de ejemplo. Al recargar, se borra lo que hagas.</span><a href={p === 'panel' ? '#inicio' : '#panel'}>{p === 'panel' ? 'Ver la web' : 'Ver el panel'}</a></div>
    {p === 'panel' ? paginas.panel : <Marco>{paginas[p]}</Marco>}</>
}
// Los enlaces normales de los textos legales también se quedan dentro de la demo.
addEventListener('click', e => { const a = (e.target as Element).closest?.('a[href^="/"]'); if (a) { e.preventDefault(); location.hash = a.getAttribute('href')!.split('/').pop()! } })
createRoot(document.getElementById('raiz')!).render(<Demo />)
