import type { ReactNode } from 'react'
import { BarraTopo } from '@rpg/ui/src/dossie'
import { Mesa, type PropsMesa } from './Mesa'
import './moldura.css'

/** A mesma moldura para quem abre sem conta: a barra não tem áreas, nome nem Sair. */
export function MolduraDeLeitura({ children, direita = <span className="conta-nome">Somente leitura</span>, ...mesa }:
  PropsMesa & { /** Canto direito da barra. */ direita?: ReactNode; children: ReactNode }) {
  return <div className="conta conta-leitura">
    <BarraTopo abas={[]} ativa="" esquerda={<span className="conta-marca">A Convergência</span>}
      direita={direita} />
    <Mesa {...mesa}>{children}</Mesa>
  </div>
}
