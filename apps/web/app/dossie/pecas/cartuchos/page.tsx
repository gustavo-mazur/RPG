import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaCartuchos } from './GaleriaCartuchos'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · cartuchos', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaCartuchos /></main>
}
