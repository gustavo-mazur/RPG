import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaCampanha } from './GaleriaCampanha'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Pasta de campanha · Dossiê vivo', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaCampanha /></main>
}
