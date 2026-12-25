import type { Metadata } from 'next'
import { Convite } from '../../../../telas/convite/Convite'
import { Tela } from '../../../_rotas/Tela'

export const metadata: Metadata = { title: 'Convite' }

/** O Next entrega o trecho como está no endereço: um código colado com espaço chega como `K7QM%202RXD`. */
function decodificar(trecho: string) {
  try { return decodeURIComponent(trecho) } catch { return trecho }
}

export default async function Pagina({ params }: { params: Promise<{ codigo: string }> }) {
  const codigo = decodificar((await params).codigo)
  return <Tela lugar={{ tela: 'convite', codigo }}><Convite key={codigo} codigo={codigo} /></Tela>
}
