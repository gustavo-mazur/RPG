import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaRoleta } from './GaleriaRoleta'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · roleta da Essência', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaRoleta /></main>
}
