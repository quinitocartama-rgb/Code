'use client'
import { useState } from 'react'
import { Sofa } from './Dibujos.tsx'

export default function AntesDespues() {
  const [x, setX] = useState(52)
  return <div className="antes" style={{ '--x': x + '%' } as React.CSSProperties}>
    <div className="sucio"><Sofa sucio /></div><div className="limpio"><Sofa /></div>
    <div className="boquilla" aria-hidden="true"><svg viewBox="0 0 80 150" width="80" height="150"><path d="M32 0h16v62l24 44v18H8v-18l24-44z" fill="#2b0d1a" /><path d="M8 124h64v12H8z" fill="#5cb8dc" /><path d="M20 106l14-26h12l14 26z" fill="#bfe6f5" /></svg></div>
    <input id="pasada" type="range" min="0" max="100" value={x} onChange={e => setX(+e.target.value)} aria-label="Pasa la máquina por el sofá" />
    <span className="pista">Arrastra para limpiar el sofá</span>
  </div>
}
