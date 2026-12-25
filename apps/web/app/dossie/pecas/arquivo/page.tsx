import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaArquivo } from './GaleriaArquivo'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · arquivo de personagens', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaArquivo />
}
