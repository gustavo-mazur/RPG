import type { Metadata } from 'next'
import { MesaDoMestre } from '../../../../../telas/mesa/MesaDoMestre'
import { Tela } from '../../../../_rotas/Tela'

export const metadata: Metadata = { title: 'Mesa de rolagens' }

/** Só do mestre, conforme `role` em `abrirCampanha`. */
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <Tela lugar={{ tela: 'rolagens', id }}><MesaDoMestre key={id} id={id} /></Tela>
}
