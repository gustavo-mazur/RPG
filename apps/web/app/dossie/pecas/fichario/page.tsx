import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import '@rpg/ui/src/dossie/fichario/fichario.css'
import '../../galeria.css'
import './fichario.css'
import { GaleriaFichario } from './GaleriaFichario'

export const metadata: Metadata = { title: 'Dossiê vivo · fichário', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaFichario />
}
