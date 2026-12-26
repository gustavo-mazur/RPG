'use client'
import { useState } from 'react'
import { CaixaDaCampanha, Janela } from '@rpg/ui/src/dossie'
import type { Conjuracao } from '@rpg/ui/src/caixa-dados/CaixaDeDados'
import { CaixaPlana } from '@rpg/ui/src/caixa-dados/CaixaPlana'
import { pesosDe } from '@rpg/ui/src/caixa-dados/selo'
import { useBandejaOcupada } from '../rolagem'
import { useAmigos } from './useAmigos'

type Props = { custo: number; motivo: string; inscricao: string; conjuracao: Conjuracao; /** Sem ela, a mesa só mostra o selo. */ aoAbrir?: () => void; rotulo?: string }
/** A cor do selo na `CaixaDeDados`. */
const COR = '#D9A6F0'

/**
 * A mesa ritual da Tela A: mostra o selo da manifestação escolhida e, quando alguém da campanha ou o mestre rola, os
 * dados dessa pessoa. Tocar nela abre o painel, que tem a bandeja dos próprios dados. Enquanto ele ou a caixa
 * ampliada está na tela, aqui fica o desenho plano: só uma cena 3D existe por vez.
 */
export function MesaRitual({ aoAbrir, rotulo, ...selo }: Props) {
  const ocupada = useBandejaOcupada()
  const { pessoas, aoParar, suspense } = useAmigos()
  const [ampliada, ampliar] = useState(false)
  const caixa = <CaixaDaCampanha {...selo} pessoas={pessoas} aoPararGrupo={aoParar} aviso={suspense ? 'O mestre rolou em segredo...' : undefined} />
  return <div className="jogar-ritual">
    {ocupada || ampliada ? <CaixaPlana conjunto="circuito" dados={[]} custo={selo.custo} motivo={selo.motivo} inscricao={selo.inscricao} cor={COR} pesos={pesosDe(selo.conjuracao)} /> : caixa}
    {aoAbrir && <button type="button" className="dv-nativo" aria-label={rotulo} title={rotulo} onClick={aoAbrir} />}
    {pessoas.length > 0 && !ocupada && <button type="button" className="dv-nativo jogar-ampliar" aria-label="Ampliar a caixa de dados" title="Ampliar" onClick={() => ampliar(true)}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M3 3h8v3H8.2l4 4-2.2 2.2-4-4V11H3ZM21 21h-8v-3h2.8l-4-4 2.2-2.2 4 4V13h3Z" fill="currentColor" /></svg>
    </button>}
    <Janela aberta={ampliada && !ocupada} aoFechar={() => ampliar(false)} titulo="Dados da campanha" largura="grande">
      <div className="jogar-ampliada">{caixa}</div>
    </Janela>
  </div>
}
