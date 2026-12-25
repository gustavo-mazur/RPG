import type { Metadata } from 'next'
import { Campanhas } from '../../../telas/campanhas/Campanhas'
import { Tela } from '../../_rotas/Tela'

export const metadata: Metadata = { title: 'Campanhas' }

export default function Pagina() {
  return <Tela lugar={{ tela: 'campanhas' }}><Campanhas /></Tela>
}
