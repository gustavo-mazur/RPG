import type { Metadata } from 'next'
import { Tela } from '../../_rotas/Tela'

export const metadata: Metadata = { title: 'Personagens' }

export default function Pagina() {
  return <Tela lugar={{ tela: 'personagens' }}>
    <main><h1>Personagens</h1></main>
  </Tela>
}
