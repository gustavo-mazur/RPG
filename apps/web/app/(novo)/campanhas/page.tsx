import type { Metadata } from 'next'
import { Tela } from '../../_rotas/Tela'

export const metadata: Metadata = { title: 'Campanhas' }

export default function Pagina() {
  return <Tela lugar={{ tela: 'campanhas' }}>
    <main><h1>Campanhas</h1></main>
  </Tela>
}
