import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaDaCampanha } from './GaleriaDaCampanha'
import '../../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · rolagens da campanha', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaDaCampanha /></main>
}
