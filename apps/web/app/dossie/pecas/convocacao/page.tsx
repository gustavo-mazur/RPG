import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import '@rpg/ui/src/dossie/convocacao/convocacao.css'
import '@rpg/ui/src/dossie/convocacao/codigo.css'
import '../../galeria.css'
import './convocacao-galeria.css'
import { GaleriaConvocacao } from './GaleriaConvocacao'

export const metadata: Metadata = { title: 'Dossiê vivo · convocação', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaConvocacao />
}
