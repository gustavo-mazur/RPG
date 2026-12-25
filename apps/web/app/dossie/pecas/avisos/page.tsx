import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaAvisos } from './GaleriaAvisos'

export const metadata: Metadata = { title: 'Dossiê vivo · avisos', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaAvisos /></main>
}
