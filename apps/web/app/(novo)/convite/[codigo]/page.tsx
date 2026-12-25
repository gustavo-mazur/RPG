import type { Metadata } from 'next'
import { Tela } from '../../../_rotas/Tela'

export const metadata: Metadata = { title: 'Convite' }

export default async function Pagina({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params
  return <Tela lugar={{ tela: 'convite', codigo }}>
    <main><h1>Convite</h1></main>
  </Tela>
}
