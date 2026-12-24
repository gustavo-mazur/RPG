import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaSuporte } from './GaleriaSuporte'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · equipado', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="dv gal"><GaleriaSuporte /></main>
}
