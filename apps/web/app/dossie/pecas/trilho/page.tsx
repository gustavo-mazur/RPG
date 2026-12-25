import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaTrilho } from './GaleriaTrilho'

export const metadata: Metadata = { title: 'Dossiê vivo · trilho', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaTrilho />
}
