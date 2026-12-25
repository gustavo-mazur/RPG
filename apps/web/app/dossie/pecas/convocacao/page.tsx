import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaConvocacao } from './GaleriaConvocacao'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · convocação', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaConvocacao />
}
