'use client'

import { createContext, useContext } from 'react'
import type { DiceColor } from '@rpg/schemas'
import type { Conjunto } from '../../caixa-dados/CaixaDeDados'
import { corDosIcones } from '../../caixa-dados/cores'
import { IconeDado } from '../icones/Icone'

export type { Conjunto }
export const CONJUNTOS: readonly { id: Conjunto; nome: string }[] = [{ id: 'circuito', nome: 'Circuito' }, { id: 'astrolabio', nome: 'Astrolábio' }]

/** O conjunto em uso e como trocá-lo. Sem ele em volta, o painel usa o Circuito e não mostra a escolha. */
export const ContextoDoConjunto = createContext<{ conjunto: Conjunto; cor?: DiceColor | null; aoTrocar: (novo: Conjunto) => void } | null>(null)

/** A escolha dos dados, no cabeçalho das fichas. Troca na hora, mesmo com os dados na mesa: não joga de novo. */
export function EscolhaDoConjunto() {
  const escolha = useContext(ContextoDoConjunto)
  if (!escolha) return null
  return <div className="dv-rolagem-conjuntos" role="group" aria-label="Conjunto de dados">
    {CONJUNTOS.map(({ id, nome }) => <button key={id} type="button" className="dv-nativo" title={nome} aria-label={nome} aria-pressed={escolha.conjunto === id}
      onClick={() => escolha.aoTrocar(id)}>
      <span style={{ color: corDosIcones(id, escolha.cor) }} aria-hidden><IconeDado faces={20} tamanho={20} /></span><b>{nome}</b>
    </button>)}
  </div>
}
