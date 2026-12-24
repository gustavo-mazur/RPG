import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaEstante } from './GaleriaEstante'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · estante de habilidades', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaEstante />
}
