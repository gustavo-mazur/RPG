import type { Metadata } from 'next'
import { Campanha } from '../../../../telas/campanha/Campanha'
import { Tela } from '../../../_rotas/Tela'

export const metadata: Metadata = { title: 'Campanha' }

/** Do jogador ou do mestre, conforme `role` em `abrirCampanha`. */
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <Tela lugar={{ tela: 'campanha', id }}><Campanha key={id} id={id} /></Tela>
}
