import type { Metadata } from 'next'
import { Tela } from '../../_rotas/Tela'
import { Entrar } from '../../../telas/entrar/Entrar'

export const metadata: Metadata = { title: 'Entrar' }

export default function Pagina() {
  return <Tela lugar={{ tela: 'entrar' }}><Entrar /></Tela>
}
