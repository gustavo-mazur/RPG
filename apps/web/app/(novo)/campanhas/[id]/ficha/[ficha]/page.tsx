import type { Metadata } from 'next'
import { Tela } from '../../../../../_rotas/Tela'
import { FichaDoJogador } from '../../../../../../telas/mestre/FichaDoJogador'

export const metadata: Metadata = { title: 'Ficha do jogador' }

/** Só leitura, para o mestre. */
export default async function Pagina({ params }: { params: Promise<{ id: string; ficha: string }> }) {
  const { id, ficha } = await params
  return <Tela lugar={{ tela: 'mestre', campanha: id, ficha }}>
    <FichaDoJogador campanha={id} ficha={ficha} />
  </Tela>
}
