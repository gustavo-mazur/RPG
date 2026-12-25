'use client'
import { CaixaDeDados, type Conjuracao } from '@rpg/ui/src/caixa-dados/CaixaDeDados'
import { CaixaPlana } from '@rpg/ui/src/caixa-dados/CaixaPlana'
import { pesosDe } from '@rpg/ui/src/caixa-dados/selo'
import { useBandejaOcupada } from '../rolagem'

type Props = { custo: number; motivo: string; inscricao: string; conjuracao: Conjuracao; /** Sem ela, a mesa só mostra o selo. */ aoAbrir?: () => void; rotulo?: string }
/** A cor do selo na `CaixaDeDados`. */
const COR = '#D9A6F0'

/**
 * A mesa ritual da Tela A: mostra o selo da manifestação escolhida e não joga dados. Tocar nela abre o painel, que
 * tem a bandeja de verdade. Enquanto ele está na tela, aqui fica o desenho plano: só uma cena 3D existe por vez.
 */
export function MesaRitual({ aoAbrir, rotulo, ...selo }: Props) {
  const ocupada = useBandejaOcupada()
  return <div className="jogar-ritual">
    {ocupada ? <CaixaPlana conjunto="circuito" dados={[]} custo={selo.custo} motivo={selo.motivo} inscricao={selo.inscricao} cor={COR} pesos={pesosDe(selo.conjuracao)} /> : <CaixaDeDados {...selo} />}
    {aoAbrir && <button type="button" className="dv-nativo" aria-label={rotulo} title={rotulo} onClick={aoAbrir} />}
  </div>
}
