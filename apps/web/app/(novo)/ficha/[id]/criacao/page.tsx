import type { Metadata } from 'next'
import { Criacao } from './Criacao'

export const metadata: Metadata = { title: 'Criação de personagem' }

export default function Pagina() {
  return <Criacao />
}
