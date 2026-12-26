'use client'

import type { CSSProperties } from 'react'
import type { DiceColor } from '@rpg/schemas'
import { corDosIcones } from '../../caixa-dados/cores'
import { IconeDado } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { CHAMADA, SITUACAO } from './formas'

export type PessoaChamada = { id: string; nome: string; cor: DiceColor; pronto: boolean }

/** Quem foi chamado para a rolagem em conjunto, com a cor dos seus dados.. */
export function ProntosDaRolagem({ pessoas }: { pessoas: readonly PessoaChamada[] }) {
  return <ul className="dv-prontos" aria-label="Quem foi chamado">
    {pessoas.map(p => <li key={p.id} data-pronto={p.pronto || undefined} style={{ '--cor': corDosIcones('circuito', p.cor) } as CSSProperties}>
      <Moldura desenho={CHAMADA} />
      <span className="dv-prontos-dado"><IconeDado faces={20} tamanho={24} /></span>
      <b title={p.nome}>{p.nome}</b>
      <span className="dv-prontos-situacao"><Moldura desenho={SITUACAO} />{p.pronto ? 'Pronto' : 'Preparando'}</span>
    </li>)}
  </ul>
}
