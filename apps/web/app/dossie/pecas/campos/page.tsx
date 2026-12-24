import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaCampos } from './GaleriaCampos'

export const metadata: Metadata = { title: 'Dossiê vivo · campos', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaCampos /></main>
}
