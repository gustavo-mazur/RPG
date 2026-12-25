import type { Metadata } from 'next'
import '@rpg/ui/src/dossie/comum.css'
import './novo.css'
import { Casca } from '../_rotas/conta'

export const metadata: Metadata = { title: { default: 'A Convergência RPG', template: '%s · A Convergência RPG' } }

export default function LayoutNovo({ children }: { children: React.ReactNode }) {
  return <div className="dv"><Casca>{children}</Casca></div>
}
