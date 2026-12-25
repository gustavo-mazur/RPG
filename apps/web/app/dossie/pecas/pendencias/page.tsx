import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaPendencias } from './GaleriaPendencias'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · falta preencher', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaPendencias /></main>
}
