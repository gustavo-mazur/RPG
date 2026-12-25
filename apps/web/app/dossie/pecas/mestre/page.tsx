import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaMesa } from './GaleriaMesa'

export const metadata: Metadata = { title: 'Dossiê vivo · mesa do mestre', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaMesa /></main>
}
