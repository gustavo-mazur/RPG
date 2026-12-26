'use client'

import { createContext, useContext } from 'react'
import { diceColors, type DiceColor } from '@rpg/schemas'
import type { Conjunto } from '../../caixa-dados/CaixaDeDados'
import { corDosIcones, corOuOrigem, PALETA } from '../../caixa-dados/cores'
import { IconeDado } from '../icones/Icone'

export type { Conjunto }
export const CONJUNTOS: readonly { id: Conjunto; nome: string }[] = [{ id: 'circuito', nome: 'Circuito' }, { id: 'astrolabio', nome: 'Astrolábio' }]

/** O conjunto em uso e como trocá-lo. Sem ele em volta, o painel usa o Circuito e não mostra a escolha. */
export const ContextoDoConjunto = createContext<{ conjunto: Conjunto; cor?: DiceColor | null; aoTrocar: (novo: Conjunto) => void; /** Cores de outras pessoas. */ usadas?: readonly DiceColor[]; /** Sem ela, a cor não aparece para escolher. */ aoPintar?: (cor: DiceColor) => void } | null>(null)

const NOMES: Record<DiceColor, string> = { amarelo: 'Amarelo', azul: 'Azul', vermelho: 'Vermelho', verde: 'Verde', roxo: 'Roxo', ciano: 'Ciano', rosa: 'Rosa', branco: 'Branco' }
/** A cor dos dados de quem joga. As de outras pessoas ficam riscadas, a não ser que não sobre nenhuma. */
function EscolhaDaCor({ cor, usadas, aoMudar }: { cor: DiceColor | null; usadas: readonly DiceColor[]; aoMudar: (cor: DiceColor) => void }) {
  const sobra = usadas.length < diceColors.length
  return <div className="dv-rolagem-cores" role="group" aria-label="Cor dos seus dados">
    {diceColors.map(c => {
      const deOutro = sobra && c !== cor && usadas.includes(c), nome = NOMES[c] + (deOutro ? ', já é de outra pessoa' : '')
      return <button key={c} type="button" className="dv-nativo" title={nome} aria-label={nome} aria-pressed={c === cor} disabled={deOutro} onClick={() => aoMudar(c)}>
        <span style={{ color: PALETA[c] }} aria-hidden><IconeDado faces={20} tamanho={20} /></span>
      </button>
    })}
  </div>
}

/** A escolha dos dados, no cabeçalho das fichas. Troca na hora, mesmo com os dados na mesa: não joga de novo. */
export function EscolhaDoConjunto() {
  const escolha = useContext(ContextoDoConjunto)
  if (!escolha) return null
  return <><div className="dv-rolagem-conjuntos" role="group" aria-label="Conjunto de dados">
    {CONJUNTOS.map(({ id, nome }) => <button key={id} type="button" className="dv-nativo" title={nome} aria-label={nome} aria-pressed={escolha.conjunto === id}
      onClick={() => escolha.aoTrocar(id)}>
      <span style={{ color: corDosIcones(id, escolha.cor) }} aria-hidden><IconeDado faces={20} tamanho={20} /></span><b>{nome}</b>
    </button>)}
  </div>{escolha.aoPintar && <EscolhaDaCor cor={corOuOrigem(escolha.conjunto, escolha.cor)} usadas={escolha.usadas ?? []} aoMudar={escolha.aoPintar} />}</>
}
