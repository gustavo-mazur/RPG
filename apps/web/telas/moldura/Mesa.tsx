import type { ReactNode } from 'react'
import { Plaqueta, Trava } from '@rpg/ui/src/dossie'
import { Moldura } from '@rpg/ui/src/dossie/moldura/Moldura'
import { Aviso, type PropsAviso } from './Aviso'
import { MESA } from './formas'

export type PropsMesa = {
  titulo: string
  /** Textos curtos ao lado do título, como "3 em jogo". */
  resumo?: readonly string[]
  /** Falha de uma ação. Aparece ao lado do título, sem empurrar a tela. */
  aviso?: PropsAviso | null
  /** Botões do canto direito do título. */
  acoes?: ReactNode
}

/** A moldura, o título grande e a área útil. Fica embaixo da barra de cada tela. */
export function Mesa({ titulo, resumo = [], aviso, acoes, children }: PropsMesa & { children?: ReactNode }) {
  return <main className="conta-mesa">
    <Moldura desenho={MESA} />
    <Trava className="conta-trava" />
    <header className="conta-topo">
      <h1>{titulo}</h1>
      {resumo.map(texto => <Plaqueta key={texto} className="conta-resumo">{texto}</Plaqueta>)}
      {aviso && <Aviso {...aviso} />}
      {acoes && <div className="conta-acoes">{acoes}</div>}
    </header>
    <div className="conta-area">{children}</div>
  </main>
}
