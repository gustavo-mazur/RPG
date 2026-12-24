'use client'

import { useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { IconeEssencia, type NomeIconeEssencia } from '../cartuchos'
import { useGiro } from './movimento'
import { cabeNoDisco, curto, discoDe, giroPara, letraDoNome, linhasDoNome, raioDe, vizinho, type Anel } from './formas'

export type ItemDaRoleta = { id: string; nome: string; /** Nome que cabe no disco, quando o completo não cabe. */ nomeCurto?: string; icone: NomeIconeEssencia }
/** De onde o anel parte depois de um arrasto. `vez` cresce a cada soltura. */
export type Soltura = { vez: number; de: number }

export type PropsAnel = {
  anel: Anel
  itens: readonly ItemDaRoleta[]
  vagas: number
  ativo?: string
  soltura: Soltura
  aoEscolher: (id: string) => void
  aoAdicionar?: () => void
  disabled: boolean
}

/** Nome escrito na ficha, em uma ou duas linhas. */
function Nome({ nome }: { nome: string }) {
  const linhas = linhasDoNome(nome)
  return <b data-duas={linhas.length > 1 || undefined} style={{ '--letra': letraDoNome(linhas) } as CSSProperties}>
    {linhas.length > 1 ? <>{linhas[0]}-<br />{linhas[1]}</> : nome}
  </b>
}

const PASSOS: Record<string, 1 | -1> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

export function AnelDaRoleta({ anel, itens, vagas, ativo, soltura, aoEscolher, aoAdicionar, disabled }: PropsAnel) {
  const total = itens.length + vagas
  const indice = itens.findIndex(i => i.id === ativo)
  const giro = giroPara(indice, total)
  const raiz = useRef<HTMLDivElement>(null)
  useGiro(raiz, giro, total, soltura)

  const teclar = (e: KeyboardEvent) => {
    const para = e.key === 'Home' ? 0 : e.key === 'End' ? itens.length - 1 : PASSOS[e.key] ? vizinho(indice, PASSOS[e.key], itens.length) : null
    const item = para === null ? undefined : itens[para]
    if (!item) return
    e.preventDefault()
    aoEscolher(item.id)
    raiz.current?.querySelector<HTMLElement>(`[data-id="${item.id}"]`)?.focus()
  }

  const disco = discoDe(anel, total)
  const estilo = { '--giro': `${giro}deg`, '--raio': raioDe(anel, total) / 10, '--disco': disco / 10 } as CSSProperties
  const lugar = (i: number) => ({ '--a': `${i * 360 / total}deg` }) as CSSProperties
  // Na metade de baixo a etiqueta do nome vai por cima, para não entrar nas ferragens.
  const baixo = (i: number) => Math.abs(curto(i * 360 / total + giro)) > 100 || undefined

  return <div ref={raiz} className="dv-roleta-anel" data-anel={anel} data-muitos={total > 12 || undefined} data-cheio={!cabeNoDisco(itens.map(i => i.nomeCurto ?? i.nome), disco) || undefined}
    style={estilo} role="radiogroup" aria-label={anel === 'forma' ? 'Formas conhecidas' : 'Efeitos conhecidos'} onKeyDown={teclar}>
    {itens.map((item, i) => <button key={item.id} type="button" role="radio" data-id={item.id} data-baixo={baixo(i)} style={lugar(i)} disabled={disabled}
      aria-checked={i === indice} aria-label={item.nome} title={item.nome} tabIndex={i === Math.max(indice, 0) ? 0 : -1}
      className="dv-nativo dv-roleta-item" onClick={() => aoEscolher(item.id)}>
      <span className="dv-roleta-disco"><IconeEssencia nome={item.icone} className="dv-roleta-icone" /><Nome nome={item.nomeCurto ?? item.nome} /></span>
      <span className="dv-roleta-nome" aria-hidden>{item.nomeCurto ?? item.nome}</span>
    </button>)}
    {Array.from({ length: vagas }, (_, v) => aoAdicionar
      ? <button key={v} type="button" style={lugar(itens.length + v)} disabled={disabled} aria-label={anel === 'forma' ? 'Adicionar forma' : 'Adicionar efeito'}
        className="dv-nativo dv-roleta-item dv-roleta-vaga" onClick={aoAdicionar}><span className="dv-roleta-disco">+</span></button>
      : <span key={v} style={lugar(itens.length + v)} className="dv-roleta-item dv-roleta-vaga" aria-hidden><span className="dv-roleta-disco">+</span></span>)}
  </div>
}
