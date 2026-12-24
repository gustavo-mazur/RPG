import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import '../../galeria.css'
import { GaleriaImplantes } from './GaleriaImplantes'

export const metadata: Metadata = { title: 'Dossiê vivo · implantes', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaImplantes />
}
