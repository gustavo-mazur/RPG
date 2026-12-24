import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaBaralho } from './GaleriaBaralho'
import '../../galeria.css'

export const metadata: Metadata = { title: 'Dossiê vivo · caixa do baralho', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaBaralho />
}
