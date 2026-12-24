import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaRoda } from './GaleriaRoda'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · roda', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaRoda />
}
