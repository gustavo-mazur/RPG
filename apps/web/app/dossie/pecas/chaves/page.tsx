import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaChaves } from './GaleriaChaves'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · chaves de leitura', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaChaves /></main>
}
