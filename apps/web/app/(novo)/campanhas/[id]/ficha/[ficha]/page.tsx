import type { Metadata } from 'next'
import { Tela } from '../../../../../_rotas/Tela'

export const metadata: Metadata = { title: 'Ficha do jogador' }

/** Só leitura, para o mestre. */
export default async function Pagina({ params }: { params: Promise<{ id: string; ficha: string }> }) {
  const { id, ficha } = await params
  return <Tela lugar={{ tela: 'mestre', campanha: id, ficha }}>
    <main><h1>Ficha do jogador</h1></main>
  </Tela>
}
