import type { Metadata } from 'next'
import { Personagens } from '../../../telas/personagens/Personagens'
import { Tela } from '../../_rotas/Tela'

export const metadata: Metadata = { title: 'Personagens' }

export default function Pagina() {
  return <Tela lugar={{ tela: 'personagens' }}><Personagens /></Tela>
}
