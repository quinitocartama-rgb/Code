import type { Slug } from '../lib/config.ts'

export function Logo({ nombre }: { nombre: string }) {
  return <span className="logo">
    <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#c2185b" /><path d="M15 0h10v5l6 7v4H9v-4l6-7z" fill="#fff" /><path d="M10 19h20v21H10z" fill="#ffd9e6" /><path d="M14 22v18M20 22v18M26 22v18" stroke="#c2185b" strokeWidth="1.6" opacity=".35" />
    </svg>{nombre.toLowerCase()}
  </span>
}

export function Sofa({ sucio }: { sucio?: boolean }) {
  const c = sucio ? { a: '#cdb48f', b: '#bfa37b', d: '#a78a62', l: '#d8c3a2' } : { a: '#fffaf3', b: '#f6ecdf', d: '#e2d2bf', l: '#ffffff' }
  return <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <rect y="418" width="800" height="102" fill="#8f0f41" />
    <circle cx="640" cy="105" r="62" fill="#d63a76" />
    <ellipse cx="400" cy="462" rx="345" ry="20" fill="#6d0a31" />
    <path d="M118 440h22v24h-14zM660 440h22l-8 24h-14z" fill="#3a1020" />
    <path d="M130 210q0-60 60-60h420q60 0 60 60v170H130z" fill={c.b} />
    <path d="M160 215q0-42 42-42h186q8 0 8 8v149H160zM404 181q0-8 8-8h186q42 0 42 42v115H404z" fill={c.a} />
    <path d="M160 300h236v36H160zM404 300h236v36H404z" fill={c.d} opacity=".55" />
    <path d="M150 326q0-14 14-14h222q12 0 12 14v52H150zM402 326q0-14 14-14h222q14 0 14 14v52H402z" fill={c.l} />
    <path d="M140 374h520v72H140z" fill={c.b} /><path d="M140 374h520v12H140z" fill={c.d} />
    <path d="M70 300q0-46 46-46t46 46v146H92q-22 0-22-22zM638 300q0-46 46-46t46 46v124q0 22-22 22h-70z" fill={c.a} />
    <path d="M140 262q22 12 22 38v146h-16V300q0-26-6-38zM638 300q0-26 22-38-6 14-6 38v146h-16z" fill={c.d} />
    {sucio && <g fill="#7a5a34">
      <path d="M212 228c18-18 52-12 56 10s-14 38-36 34-38-26-20-44z" opacity=".55" /><circle cx="285" cy="282" r="9" opacity=".5" /><circle cx="300" cy="262" r="5" opacity=".5" />
      <path d="M470 330c30-10 78-6 82 10s-30 22-56 18-52-20-26-28z" opacity=".6" /><path d="M520 208c14-10 34 0 30 16s-26 14-32 6-8-16 2-22z" opacity=".45" />
      <path d="M96 288c10-14 36-10 38 6s-12 24-26 20-20-14-12-26z" opacity=".5" /><path d="M240 330q30-8 60 2t-6 18-54-20z" opacity=".35" />
      <path d="M676 340c14-8 32 4 26 20s-24 12-30 2-6-16 4-22z" opacity=".5" />
    </g>}
  </svg>
}

const sombra = <ellipse cx="160" cy="232" rx="112" ry="9" fill="#2b0d1a" opacity=".16" />
export function DibujoMaquina({ slug }: { slug: Slug }) {
  return <svg viewBox="0 0 320 250" className="dibujo" aria-hidden="true">
    {sombra}
    {slug === 'limpiadora-sofas' && <>
      <path d="M232 150c70 10 66-92 6-96-46-3-60 24-94 20" fill="none" stroke="#2b0d1a" strokeWidth="9" strokeLinecap="round" />
      <rect x="78" y="92" width="160" height="126" rx="26" fill="#c2185b" /><path d="M78 178h160v14q0 26-26 26H104q-26 0-26-26z" fill="#8f0f41" />
      <rect x="96" y="70" width="58" height="88" rx="12" fill="#fff" /><path d="M96 112h58v34q0 12-12 12h-34q-12 0-12-12z" fill="#5cb8dc" />
      <rect x="164" y="70" width="58" height="88" rx="12" fill="#e9dccb" /><path d="M164 128h58v18q0 12-12 12h-34q-12 0-12-12z" fill="#a78a62" />
      <path d="M106 70V54q0-10 10-10h86q10 0 10 10v16h-14V58h-78v12z" fill="#2b0d1a" /><circle cx="158" cy="186" r="11" fill="#fff" />
      <circle cx="104" cy="220" r="13" fill="#2b0d1a" /><circle cx="214" cy="220" r="13" fill="#2b0d1a" />
    </>}
    {slug === 'limpiadora-tapicerias' && <>
      <path d="M202 134c58 0 74-34 66-66" fill="none" stroke="#2b0d1a" strokeWidth="8" strokeLinecap="round" />
      <path d="M256 74l6-34h18l4 34 14 18h-54z" fill="#5cb8dc" /><path d="M242 92h58v9h-58z" fill="#2b0d1a" />
      <path d="M62 150q0-34 34-34h92q34 0 34 34v68H62z" fill="#5cb8dc" /><path d="M62 190h160v28H62z" fill="#2f8db3" />
      <path d="M82 118V86q0-22 22-22h76q22 0 22 22v32h-18V88q0-7-7-7h-70q-7 0-7 7v30z" fill="#2b0d1a" />
      <rect x="80" y="134" width="56" height="50" rx="10" fill="#fff" opacity=".85" /><path d="M80 160h56v14q0 10-10 10H90q-10 0-10-10z" fill="#c2185b" opacity=".75" />
      <circle cx="182" cy="158" r="14" fill="#fff" /><path d="M182 150v9" stroke="#2b0d1a" strokeWidth="4" strokeLinecap="round" />
      <path d="M72 218h28v10H72zM184 218h28v10h-28z" fill="#2b0d1a" />
    </>}
    {slug === 'hidrolimpiadora' && <>
      <path d="M170 176c90 34 118-20 92-60" fill="none" stroke="#2b0d1a" strokeWidth="7" strokeLinecap="round" />
      <path d="M268 122l-10-16-50-52 7-7 54 48 14 20z" fill="#2b0d1a" /><path d="M206 48L142 8l-10 26z" fill="#bfe6f5" /><path d="M206 48L136 20" stroke="#5cb8dc" strokeWidth="3" />
      <path d="M92 60h14v90H92zM166 60h14v90h-14zM92 50q0-8 8-8h72q8 0 8 8v14H92z" fill="#2b0d1a" />
      <path d="M78 122q0-24 24-24h68q24 0 24 24v96H78z" fill="#fff" /><path d="M78 122q0-24 24-24h68q24 0 24 24v26H78z" fill="#c2185b" />
      <path d="M78 190h116v28H78z" fill="#e3c9d3" /><circle cx="136" cy="170" r="13" fill="#2b0d1a" /><path d="M136 163v8" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="88" cy="214" r="19" fill="#2b0d1a" /><circle cx="88" cy="214" r="7" fill="#fff" /><circle cx="184" cy="214" r="19" fill="#2b0d1a" /><circle cx="184" cy="214" r="7" fill="#fff" />
    </>}
  </svg>
}
