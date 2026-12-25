import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaCompactos } from './GaleriaCompactos'

export const metadata: Metadata = { title: 'Dossiê vivo · tamanhos compactos', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaCompactos /></main>
}
