'use client'

import { animate } from 'animejs/animation'
import { useRef, type ComponentProps, type MouseEvent, type ReactElement, type ReactNode } from 'react'
import { Icone } from '../icones/Icone'
import type { NomeIcone } from '../icones/geometria'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Parafuso } from '../pecas/Metal'
import { ABA, ABA_ATIVA, FOCO_ABA, FOCO_ACAO, FOCO_ATIVA, PENDENCIA, TECLA_CLARA } from './formas-topo'
import { IconeCombate } from './icones'

export type AbaTopo = {
  id: string
  nome: string
  /** Um ícone da base, ou o desenho pronto, com 20 px. */
  icone: NomeIcone | ReactElement
  /** Com endereço é um link; sem, é um botão. */
  href?: string
}
type PropsAbas = {
  abas: readonly AbaTopo[]
  ativa: string
  /** Em link, chame `evento.preventDefault()` para trocar de aba sem recarregar. */
  aoMudar?: (id: string, evento: MouseEvent) => void
  rotulo?: string
  /** Só para a galeria: força `cima` ou `foco` em uma aba. */
  estados?: Record<string, string>
}

/** Abas de arquivo, folha 01. A ativa é clara e se junta à folha. */
export function Abas({ abas, ativa, aoMudar, rotulo = 'Seções da ficha', estados }: PropsAbas) {
  const raiz = useRef<HTMLElement>(null)
  const { vez } = useMudou(ativa)
  useMovimento(raiz, () => {
    if (vez === 0) return
    animate('[aria-current] > .dv-topo-aba-corpo', { y: [14, 0] })
  }, [vez])
  return <nav ref={raiz} aria-label={rotulo} className="dv-topo-abas"><ul>{abas.map(a => {
    const atual = a.id === ativa
    const comum = {
      className: 'dv-nativo dv-topo-aba', 'aria-current': atual ? 'page' as const : undefined, 'data-estado': estados?.[a.id],
      onClick: (e: MouseEvent) => aoMudar?.(a.id, e),
    }
    const miolo = <span className="dv-topo-aba-corpo">
      <Moldura desenho={atual ? ABA_ATIVA : ABA} /><Moldura desenho={atual ? FOCO_ATIVA : FOCO_ABA} className="dv-foco" />
      <Parafuso tipo="cruz" tamanho={7} /><Parafuso tipo="cruz" tamanho={7} />
      {typeof a.icone === 'string' ? <Icone nome={a.icone} tamanho={20} /> : a.icone}<span className="dv-topo-aba-nome">{a.nome}</span>
    </span>
    return <li key={a.id}>{a.href !== undefined ? <a href={a.href} {...comum}>{miolo}</a> : <button type="button" {...comum}>{miolo}</button>}</li>
  })}</ul></nav>
}

/** Barra de 52 px com as abas no meio e espaço para ações dos dois lados. Sem abas, sobram os dois lados. */
export const BarraTopo = ({ esquerda, direita, ...abas }: PropsAbas & { esquerda?: ReactNode; direita?: ReactNode }) =>
  <header className="dv-topo"><div className="dv-topo-peca">
    <div className="dv-topo-lado">{esquerda}</div>
    {abas.abas.length > 0 && <Abas {...abas} />}
    <div className="dv-topo-lado" data-lado="direita">{direita}</div>
    <span className="dv-topo-trilho" aria-hidden><i /><i /><i /></span>
  </div></header>

type Acao = { nome: string; icone?: ReactNode; /** Tecla clara, para a ação principal da barra. */ destaque?: boolean; 'data-estado'?: string }
type AcaoLink = Acao & { href: string } & Omit<ComponentProps<'a'>, 'href' | 'children'>
type AcaoBotao = Acao & { href?: undefined } & Omit<ComponentProps<'button'>, 'children'>

/** Ação da barra. Com pouco espaço, o nome some da vista e fica para o leitor de tela e a dica. */
export function AcaoTopo({ nome, icone, destaque = false, ...nativo }: AcaoLink | AcaoBotao) {
  const miolo = <><Moldura desenho={FOCO_ACAO} className="dv-foco" />{destaque && <Moldura desenho={TECLA_CLARA} />}{icone}<span className="dv-topo-acao-nome" data-fixo={!icone || undefined}>{nome}</span></>
  const classe = 'dv-nativo dv-topo-acao'
  if (nativo.href !== undefined) return <a title={nome} {...nativo} className={classe} data-destaque={destaque || undefined}>{miolo}</a>
  const { href: _, ...botao } = nativo as AcaoBotao
  return <button type="button" title={nome} {...botao} className={classe} data-destaque={destaque || undefined}>{miolo}</button>
}

const SITUACOES = { salvo: ['Salvo', 'salvo'], salvando: ['Salvando', 'salvando'], erro: ['Não salvou', 'erro'] } as const
export type SituacaoSalvamento = keyof typeof SITUACOES
/** Situação do salvamento, anunciada quando muda. */
export function Salvamento({ situacao }: { situacao: SituacaoSalvamento }) {
  const [nome, icone] = SITUACOES[situacao]
  return <span role="status" className="dv-topo-salvo" data-situacao={situacao} title={nome}><IconeCombate nome={icone} tamanho={19} /><span className="dv-topo-acao-nome" data-fixo={situacao === 'erro' || undefined}>{nome}</span></span>
}

/** Etiqueta amarela de pendência. `total` já vem contado; com zero ela não aparece. */
export function EtiquetaDePendencias({ total, onClick }: { total: number; onClick: () => void }) {
  if (total <= 0) return null
  const nome = `${total} ${total === 1 ? 'pendência' : 'pendências'}`
  return <button type="button" className="dv-nativo dv-topo-acao dv-topo-pendencia" onClick={onClick} aria-label={nome}>
    <Moldura desenho={PENDENCIA} /><Moldura desenho={FOCO_ACAO} className="dv-foco" /><b>{total}<span className="dv-topo-pendencia-nome"> {total === 1 ? 'pendência' : 'pendências'}</span></b>
  </button>
}
/** Risco vertical entre grupos de ações. */
export const RiscoTopo = () => <i className="dv-topo-risco" aria-hidden />
