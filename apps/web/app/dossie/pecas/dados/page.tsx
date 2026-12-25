import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MesaDeDados } from './MesaDeDados'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · mesa de dados', robots: { index: false } }

/** Vitrine de desenvolvimento. Em produção a rota responde 404. */
export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <MesaDeDados />
}
