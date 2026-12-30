import JsonLd from '@/components/JsonLd'
import Inicio from '@/components/paginas/Inicio'
import { faqLd, meta, negocioLd } from '@/lib/seo'
export const metadata = meta('Alquiler de máquinas de limpieza en Málaga desde 20 €', 'Alquila por 24 horas una limpiadora de sofás, de tapicerías o una hidrolimpiadora en Málaga. Reserva online, pago en efectivo y entrega a domicilio.', '/')
export default function Pagina() { return <><JsonLd datos={negocioLd} /><JsonLd datos={faqLd()} /><Inicio /></> }
