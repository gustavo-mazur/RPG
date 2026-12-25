import type { Metadata } from 'next'
import { Tela } from '../../_rotas/Tela'
import { NovaSenha } from './NovaSenha'

export const metadata: Metadata = { title: 'Nova senha', robots: { index: false } }

export default function Pagina() {
  return <Tela lugar={{ tela: 'nova-senha' }}><NovaSenha /></Tela>
}
