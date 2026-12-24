import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaBancada } from './GaleriaBancada'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · bancada', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaBancada /></main>
}
