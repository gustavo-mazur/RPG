'use client'

import { useRef, useState, type CSSProperties } from 'react'
import { Botao } from '../botoes/Botao'
import type { NomeNaipe } from '../conjuracao/naipes'
import { Moldura } from '../moldura/Moldura'
import { CONSULTA_REDUZIR } from '../movimento/tempos'
import { Orelha, Parafuso } from '../pecas/Metal'
import { Compartimento, type PropsCompartimento } from './Compartimento'
import { EditorDaCarta, type MudancaDeCarta } from './EditorDaCarta'
import { BASE, CAIXA, PAINEL, PLACA } from './formas'
import { Canto } from './Canto'
import { COMPARTIMENTOS, contagem, contar, type CartaDoBaralho } from './logica'
import { colunas, useEscala } from './medida'

export type PropsCaixaDoBaralho = {
  cartas: readonly CartaDoBaralho[]
  dominados: readonly NomeNaipe[]
  motivo: string
  /** Limites de cartas conhecidas e na mão. A regra fica fora daqui. */
  conhece?: number
  leva?: number
  porques?: Partial<Record<NomeNaipe, string>>
  /** Devolva o id da carta criada para ela já abrir no editor. */
  aoCriar?: (naipe: NomeNaipe) => string | void
  aoMudar?: (id: string, mudanca: MudancaDeCarta) => void
  aoExcluir?: (id: string) => void
  aoDominar?: (naipe: NomeNaipe, dominado: boolean) => void
  escolhidaDeInicio?: string
} & Pick<PropsCompartimento, 'forcar'>

const Placar = ({ rotulo, valor, passou }: { rotulo: string; valor: string; passou: boolean }) =>
  <p className="dv-baralho-placar" data-passou={passou || undefined}><Moldura desenho={PLACA} /><Parafuso tipo="fenda" tamanho={12} /><span>{rotulo} <b>{valor}</b></span><Parafuso tipo="fenda" tamanho={12} /></p>

/** Caixa do baralho, folha 24: um compartimento por naipe. */
export function CaixaDoBaralho({ cartas, dominados, motivo, conhece, leva, porques, aoCriar, aoMudar, aoExcluir, aoDominar, escolhidaDeInicio, forcar }: PropsCaixaDoBaralho) {
  const [escolhida, setEscolhida] = useState<string | null>(escolhidaDeInicio ?? null)
  const [editando, setEditando] = useState<string | null>(null)
  const raiz = useRef<HTMLElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  useEscala(lista)
  // Quem abriu o editor pode ter sumido (a vaga, a carta excluída): o foco volta para a carta ou a caixa.
  const fechar = () => {
    const carta = raiz.current?.querySelector<HTMLElement>(`[data-carta="${editando}"] .dv-carta`)
    setEditando(null)
    requestAnimationFrame(() => (carta?.isConnected ? carta : raiz.current)?.focus())
  }
  // A carta nova entra e assenta antes de o editor cobrir a caixa.
  const abrirDepois = (id: string) => setTimeout(() => setEditando(id), window.matchMedia(CONSULTA_REDUZIR).matches ? 0 : 560)
  const atual = cartas.find(c => c.id === escolhida)
  const aberta = cartas.find(c => c.id === editando)
  const { conhecidas, naMao } = contar(cartas)
  const pilhas = COMPARTIMENTOS.map(({ id }) => dominados.includes(id) && cartas.filter(c => c.naipe === id).length > 1)

  return <section ref={raiz} tabIndex={-1} className="dv-baralho" aria-label="Baralho">
    <Moldura desenho={CAIXA} />
    <Orelha className="dv-baralho-orelha" /><Orelha className="dv-baralho-orelha" />
    <span className="dv-baralho-base" aria-hidden><Moldura desenho={BASE} /></span>
    <div className="dv-baralho-grade">
    <Moldura desenho={PAINEL} />
    {[0, 1, 2, 3].map(i => <Canto key={i} />)}
    <ul ref={lista} className="dv-baralho-naipes" style={{ '--colunas': colunas(pilhas) } as CSSProperties}>
      {COMPARTIMENTOS.map(({ id: naipe }) => <Compartimento key={naipe} naipe={naipe} motivo={motivo} porque={porques?.[naipe]}
        cartas={cartas.filter(c => c.naipe === naipe)} dominado={dominados.includes(naipe)} escolhida={escolhida} forcar={forcar}
        aoEscolher={setEscolhida}
        aoCriar={aoCriar && (() => { const nova = aoCriar(naipe); if (nova) { setEscolhida(nova); abrirDepois(nova) } })}
        aoDominar={aoDominar && (d => aoDominar(naipe, d))} />)}
    </ul>
    </div>
    <div className="dv-baralho-rodape">
      <Placar rotulo="Conhece" valor={contagem(conhecidas, conhece)} passou={conhecidas > (conhece ?? Infinity)} />
      <Placar rotulo="Na mão" valor={contagem(naMao, leva)} passou={naMao > (leva ?? Infinity)} />
      {atual && aoMudar && dominados.includes(atual.naipe) && <div className="dv-baralho-acoes" role="group" aria-label={atual.nome || 'Carta sem nome'}>
        <strong>{atual.nome || 'Sem nome'}</strong>
        <Botao tipo="pequeno" onClick={() => aoMudar(atual.id, { naMao: !atual.naMao })}>{atual.naMao ? 'Guardar' : 'Pôr na mão'}</Botao>
        <Botao tipo="pequeno" onClick={() => setEditando(atual.id)}>Editar</Botao>
      </div>}
    </div>
    {aberta && aoMudar && <EditorDaCarta key={aberta.id} carta={aberta} dominados={dominados} aoMudar={m => aoMudar(aberta.id, m)}
      aoExcluir={aoExcluir && (() => { aoExcluir(aberta.id); setEditando(null); setEscolhida(null) })} aoFechar={fechar} />}
  </section>
}
