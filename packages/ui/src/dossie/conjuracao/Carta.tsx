'use client'

import { createTimeline } from 'animejs/timeline'
import { set } from 'animejs/utils'
import { useRef, type ComponentProps } from 'react'
import { Simbolo } from '../../icones'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { BASE, FOCO_CARTA, FRENTE, VERSO } from './formasCarta'
import { FundoDoNaipe } from './FundoDoNaipe'
import { DURACAO_GESTO, GESTOS } from './gestos'
import type { NomeNaipe } from './naipes'
import { descreverCarta } from './texto'

export type PropsCarta = {
  nome: string
  naipe: NomeNaipe
  /** Custo em PE. Nulo mostra "?". */
  custo: number | null
  /** Escrito pelo jogador. O desenho encolhe para o texto caber; se nem assim couber, o texto rola. */
  texto?: string
  /** Sinal da Essência, desenhado no verso. */
  motivo: string
  escolhida?: boolean
  /** Vira a carta de costas, depois do gesto do naipe. */
  usada?: boolean
  /** Falso deixa a carta em contorno tracejado, sem ação. */
  conhecida?: boolean
  /** Sem custo, a carta não aceita clique. Falso libera, para quem só edita ou organiza. */
  travaSemCusto?: boolean
}
type Nativo = Omit<ComponentProps<'button'>, 'children' | 'ref' | 'aria-label' | 'aria-pressed'> & {
  /** Força um estado visual (`cima` ou `foco`). */
  'data-estado'?: string
}

/** Letras que cabem com o desenho no menor tamanho. Acima disto o texto vira área de rolagem. */
const TEXTO_QUE_CABE = 110
const PONTOS = Array.from({ length: 24 }, (_, i) => {
  const a = i * Math.PI / 12
  return <circle key={i} cx={(43.5 * Math.sin(a)).toFixed(2)} cy={(-43.5 * Math.cos(a)).toFixed(2)} r={i % 6 ? 1 : 1.5} fill="currentColor" stroke="none" />
})

/** Carta espessa, folha 14. O botão fica parado e só o desenho sobe, para o ponteiro não perder a carta. */
export function Carta({ nome, naipe, custo, texto, motivo, escolhida = false, usada = false, conhecida = true, travaSemCusto = true, disabled = false, className = '', onClick, ...nativo }: PropsCarta & Nativo) {
  const raiz = useRef<HTMLButtonElement>(null)
  const { vez } = useMudou(usada)
  const { vez: vezEscolha } = useMudou(escolhida)
  const titulo = nome.trim() || 'Sem nome'
  const travada = custo === null && travaSemCusto

  useMovimento(raiz, () => {
    if (vez === 0 || !usada || !raiz.current) return
    set('.dv-carta-verso', { opacity: 0 })
    const tl = createTimeline()
    tl.add('.dv-carta-frente', { opacity: [1, 1], duration: DURACAO_GESTO + TEMPO.toque }, 0)
    GESTOS[naipe](tl, raiz.current)
    tl.add('.dv-carta-frente', { rotateY: [0, 90], duration: TEMPO.toque, ease: CURVA.sair }, DURACAO_GESTO)
      .add('.dv-carta-frente', { opacity: [1, 0], duration: 1 }, DURACAO_GESTO + TEMPO.toque)
      .add('.dv-carta-verso', { opacity: [0, 1], duration: 1 }, DURACAO_GESTO + TEMPO.toque)
      .add('.dv-carta-verso', { rotateY: [-90, 0], duration: TEMPO.curto }, DURACAO_GESTO + TEMPO.toque)
  }, [vez])
  useMovimento(raiz, () => {
    if (vezEscolha === 0 || !escolhida) return
    createTimeline().add('.dv-carta-fita', { y: [-22, 0], duration: TEMPO.curto })
  }, [vezEscolha])

  return <button type="button" {...nativo} ref={raiz} disabled={disabled || !conhecida} aria-disabled={travada || undefined} onClick={e => { if (!travada) onClick?.(e) }} aria-pressed={conhecida ? escolhida : undefined}
    aria-label={descreverCarta({ nome: titulo, custo, naipe, texto, usada, conhecida })}
    data-naipe={naipe} data-usada={usada || undefined} data-desconhecida={!conhecida || undefined}
    className={`dv-nativo dv-carta ${disabled ? 'dv-desligada' : ''} ${className}`}>
    <span className="dv-carta-corpo">
      <Moldura desenho={FOCO_CARTA} className="dv-foco" />
      {conhecida && <Moldura desenho={BASE} className="dv-carta-base" />}
      <span className="dv-carta-frente">
        {conhecida
          ? <><Moldura desenho={BASE} /><Moldura desenho={FRENTE} /></>
          : <svg className="dv-carta-vaga" viewBox="0 0 150 235" aria-hidden><path d="M14 1.5H136L148.5 14V221L136 233.5H14L1.5 221V14Z" /></svg>}
        {escolhida && conhecida && <span className="dv-carta-furo"><i /><svg className="dv-carta-fita" viewBox="0 0 24 40" width="24" height="40" aria-hidden><path d="M1 1.5L12 9.5L23 1.5V39H1Z" /></svg></span>}
        <span className="dv-carta-indice" data-largo={(custo ?? 0) > 9 || undefined} data-sem-custo={custo === null || undefined}><b>{custo ?? '?'}</b><small>PE</small><Simbolo naipe={naipe} tamanho={16} /></span>
        <strong className="dv-carta-nome" lang="pt-BR" data-longo={titulo.length > 12 ? 'muito' : titulo.length > 10 || undefined}>{titulo}</strong>
        <FundoDoNaipe naipe={naipe} soNaipe={!conhecida} />
        <span className="dv-carta-texto" {...(conhecida && texto && texto.length > TEXTO_QUE_CABE && { 'data-rola': true, tabIndex: -1 })}>{conhecida ? texto : 'Não conhecida'}</span>
      </span>
      {usada && <span className="dv-carta-verso">
        <Moldura desenho={BASE} /><Moldura desenho={VERSO} />
        <svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor" aria-hidden>
          <circle r="48.5" strokeWidth="1.8" /><circle r="38.5" strokeWidth="1.3" />{PONTOS}
          <path d={motivo} transform="scale(2.6) translate(-12 -12)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>}
    </span>
  </button>
}
