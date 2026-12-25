import type { Metadata } from 'next'
import { Criacao } from '../../../../../telas/criacao'

export const metadata: Metadata = { title: 'Criação de personagem' }

export default function Pagina() {
  return <Criacao />
}
