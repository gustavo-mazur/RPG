'use client'

import { animate } from 'animejs/animation'
import { createTimeline } from 'animejs/timeline'
import { useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Furo, Parafuso, Plaqueta } from '../pecas/Metal'
import { Divisoria } from '../pecas/Papel'
import { Argola, Dobradica } from './Ferragens'
import { BARRA, CAIXA_ATAQUE, FOCO_ATAQUE, FOCO_REACAO, PLACA_ATAQUE, PLACA_REACAO, PLAQUINHA } from './formas-golpes'

export type PropsGolpe = {
  nome: string
  /** Linha de baixo, já pronta: "1d6 + 2 cortante" ou "Reflexos, defesa ativa". */
  detalhe?: string
  /** Desenho de uma cor só, que herda a cor do texto. */
  icone: ReactNode
  escolhido?: boolean
  /** Total do último teste. Só aparece na peça escolhida. */
  resultado?: number | null
  aoEscolher: () => void
  disabled?: boolean
  /** Só para a galeria: `cima`, `apertado` ou `foco`. */
  'data-estado'?: string
}

const lido = (nome: string, detalhe: string | undefined, resultado: number | null) =>
  [nome, detalhe, resultado !== null && `resultado ${resultado}`].filter(Boolean).join(', ')

const parafusos = [0, 1, 2, 3].map(i => <span key={i} className="dv-golpe-parafuso" data-canto={i}><Parafuso tipo="cruz" tamanho={10} /></span>)
const texto = (nome: string, detalhe?: string) => <span className="dv-golpe-texto">
  <b data-longo={nome.length > 11 || undefined}>{nome}</b>{detalhe && <span>{detalhe}</span>}
</span>

/** Placa octogonal com dobradiça, folha 08. Ocupa a largura e a altura que receber; a mínima é 96 px. */
export function Ataque({ nome, detalhe, icone, escolhido = false, resultado = null, aoEscolher, disabled = false, ...resto }: PropsGolpe) {
  const raiz = useRef<HTMLButtonElement>(null)
  const total = escolhido ? resultado : null
  const escolha = useMudou(escolhido).vez
  const { vez } = useMudou(resultado)
  // Ao escolher, a placa abre e bate. É o que mostra o mecanismo no toque, onde não há ponteiro.
  useMovimento(raiz, () => {
    if (escolha === 0 || !escolhido) return
    createTimeline()
      .add('.dv-ataque-tampa', { rotateX: 26, duration: TEMPO.toque })
      .add('.dv-ataque-tampa', { rotateX: 0, duration: TEMPO.toque, ease: CURVA.bater })
  }, [escolha])
  useMovimento(raiz, () => {
    if (vez === 0 || total === null) return
    animate('.dv-plaqueta', { scale: [1.35, 1], duration: TEMPO.toque, ease: CURVA.bater })
  }, [vez])

  return <button ref={raiz} type="button" {...resto} disabled={disabled} aria-pressed={escolhido} aria-label={lido(nome, detalhe, total)}
    onClick={aoEscolher} className={`dv-nativo dv-golpe dv-ataque ${disabled ? 'dv-desligada' : ''}`}>
    <span className="dv-ataque-caixa"><Moldura desenho={CAIXA_ATAQUE} /></span>
    <span className="dv-ataque-placa"><span className="dv-ataque-tampa">
      <Moldura desenho={FOCO_ATAQUE} className="dv-foco" />
      <Moldura desenho={PLACA_ATAQUE} />
      {parafusos}
      <span className="dv-golpe-icone">{total === null ? icone : <Plaqueta>{total}</Plaqueta>}</span>
      <Divisoria />
      {texto(nome, detalhe)}
      <span className="dv-golpe-barra"><Moldura desenho={BARRA} /></span>
    </span></span>
    <Dobradica />
  </button>
}

/** Etiqueta em pé com argola, folha 09. Balança presa na argola e para. */
export function Reacao({ nome, detalhe, icone, escolhido = false, resultado = null, aoEscolher, disabled = false, ...resto }: PropsGolpe) {
  const raiz = useRef<HTMLButtonElement>(null)
  const balancando = useRef(false)
  const [empurrao, setEmpurrao] = useState(0)
  const total = escolhido ? resultado : null
  const { vez } = useMudou(resultado)
  const empurrar = () => { if (!disabled && !balancando.current) setEmpurrao(n => n + 1) }

  useMovimento(raiz, () => {
    if (empurrao === 0) return
    balancando.current = true
    const parar = () => { balancando.current = false }
    animate('.dv-reacao-etiqueta', {
      rotate: [{ to: 6, duration: 170, ease: CURVA.assentar }, ...[-4, 2.4, -1.2, 0].map(to => ({ to, duration: 230, ease: 'inOutSine' }))],
      onComplete: parar,
    })
    return parar
  }, [empurrao])
  useMovimento(raiz, () => {
    if (vez === 0 || total === null) return
    animate('.dv-reacao-total', { scale: [1.35, 1], duration: TEMPO.toque, ease: CURVA.bater })
  }, [vez])

  return <button ref={raiz} type="button" {...resto} disabled={disabled} aria-pressed={escolhido} aria-label={lido(nome, detalhe, total)}
    onPointerEnter={(e: PointerEvent) => { if (e.pointerType !== 'touch') empurrar() }}
    onFocus={(e: FocusEvent) => { if (e.target.matches(':focus-visible')) empurrar() }}
    onClick={() => { empurrar(); aoEscolher() }}
    className={`dv-nativo dv-golpe dv-reacao ${disabled ? 'dv-desligada' : ''}`}>
    <span className="dv-reacao-etiqueta">
      <span className="dv-reacao-corpo">
        <Moldura desenho={FOCO_REACAO} className="dv-foco" />
        <Moldura desenho={PLACA_REACAO} />
        {parafusos}
        {total === null ? <span className="dv-golpe-icone">{icone}</span>
          : <span className="dv-reacao-total"><Moldura desenho={PLAQUINHA} /><Furo tamanho={6} /><span className="dv-golpe-icone">{icone}</span><Divisoria /><b>{total}</b><Furo tamanho={6} /></span>}
        {texto(nome, detalhe)}
        <span className="dv-golpe-barra"><Moldura desenho={BARRA} /></span>
      </span>
      <Argola />
    </span>
  </button>
}

/** Os dois grupos juntos, em 440 × 200. Cada filho é um `<li>`; o que passar rola dentro do espaço. */
export const Golpes = ({ ataques, reacoes }: { ataques: ReactNode; reacoes: ReactNode }) =>
  <div className="dv-golpes-espaco"><div className="dv-golpes">
    <ul aria-label="Ataques" className="dv-golpes-ataques dv-rola">{ataques}</ul>
    <ul aria-label="Reações" className="dv-golpes-reacoes dv-rola">{reacoes}</ul>
  </div></div>
