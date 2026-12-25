'use client'

import { createTimeline } from 'animejs/timeline'
import { animate } from 'animejs/animation'
import { useRef, useState, type ReactNode } from 'react'
import { Icone } from '../icones/Icone'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { Divisoria } from '../pecas/Papel'
import { Cordao, Ilhos, Suporte } from './Cordao'
import { ETIQUETA, FOCO_ETIQUETA } from './formas-condicao'
import { IconeCombate } from './icones'
import { juntar, type NaLista } from './lista'

export type PropsCondicao = {
  nome: string
  /** O que ela faz, já pronto: "Percepção −2". */
  efeito?: string
  /** Prazo por extenso: "2 rodadas", "Até o fim da cena". */
  prazo?: string
  /** Rodadas que faltam. Cada uma é uma plaqueta pendurada; com 1, o prazo fica escuro. */
  rodadas?: number
  /** Sem função, não há botão de remover. */
  aoRemover?: () => void
  /** O cordão já arrebentou. */
  encerrada?: boolean
}
export type CondicaoAtiva = Omit<PropsCondicao, 'aoRemover' | 'encerrada'> & { id: string }

/** Mais que isso não cabe embaixo da etiqueta; o número está escrito no prazo. */
const MAX_PLAQUETAS = 6
/** Efeito maior que isto desce para uma linha própria, na largura toda. */
const EFEITO_CURTO = 34

/** Etiqueta presa por cordão, folha 10. Use dentro de `Condicoes`, que cuida da entrada e da saída. */
export function Condicao({ nome, efeito, prazo, rodadas = 0, aoRemover, encerrada = false }: PropsCondicao) {
  return <div className="dv-condicao" data-encerrada={encerrada || undefined} data-ultima={(!encerrada && rodadas === 1) || undefined}
    data-longa={(efeito?.length ?? 0) > EFEITO_CURTO || undefined}>
    <Suporte />
    <div className="dv-etiqueta">
      {!encerrada && rodadas > 0 && <span className="dv-etiqueta-plaquetas" aria-hidden>
        {Array.from({ length: Math.min(rodadas, MAX_PLAQUETAS) }, (_, i) => <i key={i} />)}
      </span>}
      <Moldura desenho={ETIQUETA} />
      <Ilhos />
      <strong>{nome}</strong>
      {efeito && <><Divisoria /><span className="dv-condicao-efeito">{efeito}</span></>}
      {(encerrada || prazo) && <><Divisoria /><span className="dv-condicao-prazo">{encerrada ? 'Encerrada' : prazo}</span></>}
      {aoRemover && !encerrada && <button type="button" className="dv-nativo dv-condicao-remover" onClick={aoRemover} aria-label={`Remover ${nome}`}>
        <IconeCombate nome="remover" tamanho={12} />
      </button>}
      <Cordao ponta="etiqueta" arrebentado={encerrada} />
    </div>
    <Cordao ponta="suporte" arrebentado={encerrada} />
  </div>
}

/** Vaga tracejada, no formato da etiqueta. */
export const VagaCondicao = ({ children = 'Condição', ...nativo }: { children?: ReactNode; onClick: () => void; disabled?: boolean; 'data-estado'?: string }) =>
  <button type="button" {...nativo} className={`dv-nativo dv-vaga ${nativo.disabled ? 'dv-desligada' : ''}`}>
    <Moldura desenho={FOCO_ETIQUETA} className="dv-foco" />
    <i className="dv-vaga-fio" aria-hidden /><i className="dv-vaga-fio" aria-hidden />
    <svg className="dv-vaga-ponta" viewBox="0 0 24 36" width="24" height="36" aria-hidden><path d="M14 1L1 14V22L14 35" /><circle cx="13" cy="18" r="4" /></svg>
    <svg className="dv-vaga-ponta" viewBox="0 0 10 36" width="10" height="36" aria-hidden><path d="M1 1L9 9V12.5L5 13.5V22.5L9 23.5V27L1 35" /></svg>
    <Icone nome="mais" tamanho={19} /><span>{children}</span>
  </button>

/** Um item da lista. Entra balançando; ao sair, o cordão arrebenta e a etiqueta cai. */
function Item({ item, saindo, novo, aoRemover, aoSair }: NaLista<CondicaoAtiva> & { aoRemover?: () => void; aoSair: () => void }) {
  const raiz = useRef<HTMLLIElement>(null)
  useMovimento(raiz, () => {
    if (!saindo) {
      if (novo) animate('.dv-etiqueta', { rotate: [{ from: -7, to: 3 }, { to: -1.5 }, { to: 0 }], duration: TEMPO.curto })
      return
    }
    createTimeline({ onComplete: aoSair })
      .add('.dv-etiqueta', { rotate: [0, 4], y: [0, 3], duration: TEMPO.toque })
      .add('.dv-etiqueta', { y: 64, x: 10, rotate: 11, duration: TEMPO.longo, ease: CURVA.sair })
      .add('.dv-etiqueta', { opacity: 0, duration: TEMPO.curto, ease: CURVA.sair }, `-=${TEMPO.curto}`)
      .add('.dv-condicao-suporte, .dv-cordao', { opacity: 0, duration: TEMPO.curto }, `-=${TEMPO.toque}`)
      .add(raiz.current!, { height: 0, marginBottom: 0, duration: TEMPO.curto })
  }, [saindo], () => { if (saindo) aoSair() })
  return <li ref={raiz} inert={saindo} aria-hidden={saindo || undefined} data-saindo={saindo || undefined}>
    <Condicao {...item} encerrada={saindo} aoRemover={aoRemover} />
  </li>
}

/** Condições em vigor e a vaga no fim. Tire o item da lista quando ela acabar: a peça cai sozinha. */
export function Condicoes({ condicoes, aoRemover, aoAdicionar, disabled = false }: {
  condicoes: readonly CondicaoAtiva[]
  aoRemover?: (id: string) => void
  aoAdicionar?: () => void
  disabled?: boolean
}) {
  const [memoria, setMemoria] = useState(() => ({ fonte: condicoes, lista: condicoes.map(item => ({ item, saindo: false, novo: false })), aviso: '' }))
  if (memoria.fonte !== condicoes) {
    const lista = juntar(memoria.lista, condicoes)
    const caiu = lista.filter(n => n.saindo && !memoria.lista.some(m => m.saindo && m.item.id === n.item.id)).map(n => n.item.nome)
    setMemoria({ fonte: condicoes, lista, aviso: caiu.length ? `${caiu.join(', ')}: condição encerrada` : memoria.aviso })
  }
  const raiz = useRef<HTMLDivElement>(null)

  /** O botão apertado vai sumir: o foco passa para o próximo, ou para a vaga. */
  const remover = (id: string) => {
    const botoes = [...raiz.current?.querySelectorAll<HTMLElement>('li:not([data-saindo]) .dv-condicao-remover') ?? []]
    const i = botoes.indexOf(document.activeElement as HTMLElement)
    if (i >= 0) (botoes[i + 1] ?? raiz.current?.querySelector<HTMLElement>('.dv-vaga') ?? botoes[i - 1])?.focus({ preventScroll: true })
    aoRemover?.(id)
  }
  return <div ref={raiz} className="dv-condicoes">
    <ul aria-label="Condições" className="dv-rola">{memoria.lista.map(n => <Item key={`${n.item.id}${n.saindo ? ' saindo' : ''}`} {...n}
      aoRemover={aoRemover && !disabled ? () => remover(n.item.id) : undefined}
      aoSair={() => setMemoria(m => ({ ...m, lista: m.lista.filter(l => !(l.saindo && l.item.id === n.item.id)) }))} />)}</ul>
    {aoAdicionar && <VagaCondicao onClick={aoAdicionar} disabled={disabled} />}
    <span role="status" className="dv-oculto">{memoria.aviso}</span>
  </div>
}
