import Link from 'next/link'
export default function NoExiste() { return <div className="entrar"><h1>Esta página no existe</h1><p>Puede que el enlace esté mal escrito.</p><Link className="boton grande" href="/">Ir al inicio</Link></div> }
