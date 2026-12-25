import type { Metadata } from 'next'
import { Tela } from '../../../_rotas/Tela'

export const metadata: Metadata = { title: 'Campanha' }

/** Do jogador ou do mestre, conforme `role` em `abrirCampanha`. */
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <Tela lugar={{ tela: 'campanha', id }}>
    <main><h1>Campanha</h1></main>
  </Tela>
}
