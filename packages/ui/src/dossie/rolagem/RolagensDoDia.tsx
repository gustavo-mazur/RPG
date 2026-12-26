'use client'

import type { CSSProperties } from 'react'
import type { DiceColor } from '@rpg/schemas'
import { corDosIcones } from '../../caixa-dados/cores'
import { Botao } from '../botoes/Botao'
import { IconeDado } from '../icones/Icone'
import type { Faces } from '../icones/geometria'
import { Moldura } from '../moldura/Moldura'
import type { Conjunto } from './ConjuntoDeDados'
import { REGISTRO } from './formas'
import { Segredo } from './Segredo'

export type LinhaDoDia = {
  id: string
  nome: string
  teste: string
  /** Como "21:43". */
  hora: string
  cor: DiceColor
  conjunto: Conjunto
  oculta: boolean
  /** Nasceu oculta e o mestre já mostrou. */
  revelada?: boolean
  podeRevelar?: boolean
  /** Total nulo mostra "?". */
  grupos: { dados: { faces: number; valor: number; mantido: boolean }[]; total: number | null }[]
}

/** O registro do dia, na ordem recebida: da rolagem mais nova para a mais antiga. A altura vem de quem usa, e a lista rola por dentro. */
export function RolagensDoDia({ itens, aoRevelar, ocupado, rotulo = 'Rolagens do dia', vazio = 'Nenhuma rolagem ainda', className = '' }: {
  itens: readonly LinhaDoDia[]
  aoRevelar: (id: string) => void
  /** A que está sendo revelada: uma por vez, e os outros botões esperam. */
  ocupado?: string | null
  /** O nome da lista para o leitor de tela. */
  rotulo?: string
  /** A frase da lista vazia. */
  vazio?: string
  className?: string
}) {
  return <div className={`dv-dia dv-rola ${className}`} role="region" aria-label={rotulo} tabIndex={0}>
    {itens.length ? <ol>{itens.map(l => <Linha key={l.id} {...l} aoRevelar={aoRevelar} ocupado={l.id === ocupado} parado={!!ocupado} />)}</ol>
      : <p className="dv-dia-vazio">{vazio}</p>}
  </div>
}

function Linha({ id, nome, teste, hora, cor, conjunto, oculta, revelada, podeRevelar, grupos, aoRevelar, ocupado, parado }: LinhaDoDia & { aoRevelar: (id: string) => void; ocupado: boolean; parado: boolean }) {
  return <li className="dv-dia-linha" tabIndex={-1} style={{ '--cor': corDosIcones(conjunto, cor) } as CSSProperties}>
    <Moldura desenho={REGISTRO} /><i className="dv-dia-cor" aria-hidden />
    <header><b title={nome}>{nome}</b><time>{hora}</time></header>
    <p title={teste}>{teste}</p>
    {grupos.map(({ dados, total }, i) => <div key={i} className="dv-dia-grupo">
      {grupos.length > 1 && <small><span className="dv-oculto">Grupo </span>{i + 1}</small>}
      <span className="dv-dia-dados" role="img" aria-label={dados.map(d => `d${d.faces}: ${d.valor}${d.mantido ? '' : ', fora'}`).join('; ')}>
        {dados.map((d, k) => <span key={k} data-fora={!d.mantido || undefined}><IconeDado faces={d.faces as Faces} tamanho={11} />{d.valor}</span>)}
      </span>
      <strong><span className="dv-oculto">Total </span>{total ?? '?'}</strong>
    </div>)}
    {(oculta || revelada || podeRevelar) && <footer>
      {oculta ? <span className="dv-dia-marca" data-oculta><Segredo />Em segredo</span> : revelada && <span className="dv-dia-marca"><Segredo aberto />Revelada</span>}
      {podeRevelar && <Botao tipo="pequeno" disabled={parado} aria-label={`${ocupado ? 'Revelando' : 'Revelar'}: ${teste}`} onClick={e => {
        // O botão some ao revelar: o foco fica na linha, e não volta ao começo da página.
        e.currentTarget.closest('li')!.focus({ preventScroll: true })
        aoRevelar(id)
      }}>{ocupado ? 'Revelando…' : 'Revelar'}</Botao>}
    </footer>}
  </li>
}
