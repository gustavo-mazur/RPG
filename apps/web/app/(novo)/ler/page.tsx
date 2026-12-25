import type { Metadata } from 'next'
import { Tela } from '../../_rotas/Tela'
import { Leitura } from './Leitura'

export const metadata: Metadata = { title: 'Leitura da ficha', robots: { index: false } }

export default function Pagina() {
  return <Tela lugar={{ tela: 'ler' }}><Leitura /></Tela>
}
