import { aNombre } from './rutas.ts'
export default ({ href, ...p }: React.ComponentProps<'a'>) => <a href={'#' + aNombre(href!)} {...p} />
