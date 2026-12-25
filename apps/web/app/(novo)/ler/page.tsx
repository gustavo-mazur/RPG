import type { Metadata } from 'next'
import { Tela } from '../../_rotas/Tela'
import { Ler } from '../../../telas/ler/Ler'

export const metadata: Metadata = { title: 'Leitura da ficha', robots: { index: false } }

export default function Pagina() {
  return <Tela lugar={{ tela: 'ler' }}><Ler /></Tela>
}
