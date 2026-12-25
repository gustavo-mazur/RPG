import type { ReactNode } from 'react'
import { Moldura } from '@rpg/ui/src/dossie/moldura/Moldura'
import { Furo } from '@rpg/ui/src/dossie'
import { FOLHA } from './formas'

/** Folha solta sobre a mesa: convite de lista vazia e recados curtos. */
export function Folha({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="conta-folha">
    <Moldura desenho={FOLHA} />
    <Furo tamanho={13} /><Furo tamanho={13} />
    <h2>{titulo}</h2>
    {children}
  </div>
}
