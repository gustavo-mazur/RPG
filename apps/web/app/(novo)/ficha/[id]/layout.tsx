import type { Metadata } from 'next'
import { FichaAberta } from '../../../_rotas/ficha'
import { Tela } from '../../../_rotas/Tela'

export const metadata: Metadata = { title: 'Ficha' }

/** A sessão da ficha mora aqui, acima das abas e da criação, e só fecha ao sair da ficha. */
export default async function LayoutDaFicha({ params, children }: { params: Promise<{ id: string }>; children: React.ReactNode }) {
  const { id } = await params
  return <Tela lugar={{ tela: 'ficha', id }}><FichaAberta id={id}>{children}</FichaAberta></Tela>
}
