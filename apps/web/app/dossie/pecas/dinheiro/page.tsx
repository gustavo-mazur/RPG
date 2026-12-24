import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GaleriaDinheiro } from './GaleriaDinheiro'

export const metadata: Metadata = { title: 'Dossiê vivo · dinheiro', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <GaleriaDinheiro />
}
