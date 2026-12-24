import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaCarga } from './GaleriaCarga'
import '../../galeria.css'
import './galeriaCarga.css'

export const metadata: Metadata = { title: 'Dossiê vivo · estojo de carga', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaCarga /></main>
}
