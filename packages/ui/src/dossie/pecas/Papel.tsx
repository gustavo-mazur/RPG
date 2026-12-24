'use client'

import { createTimeline } from 'animejs/timeline'
import { useRef, type ReactNode } from 'react'
import { recortar } from '../moldura/contorno'
import { desenhar, Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'

/** Linha fina entre partes da mesma folha. Só visual: use títulos e listas para a estrutura. */
export const Divisoria = ({ direcao = 'vertical', tracejada = false, className = '' }: { direcao?: 'vertical' | 'horizontal'; tracejada?: boolean; className?: string }) =>
  <i className={`dv-divisoria ${className}`} data-direcao={direcao} data-tracejada={tracejada || undefined} aria-hidden />

/** Rótulo pequeno em cima e valor embaixo. Vários campos vão dentro de um `<dl className="dv-campos">`. */
export const Campo = ({ rotulo, children }: { rotulo: string; children: ReactNode }) =>
  <div className="dv-campo"><dt>{rotulo}</dt><dd>{children}</dd></div>

const CARIMBO = desenhar(recortar({ corte: 2 }), [
  { cor: 'currentColor', espessura: 2.5 }, { cor: 'currentColor', recuo: 4, espessura: 1 },
])
/** Carimbo. `vez` cresce a cada batida; 0 quer dizer que ele já estava no papel. */
export function Carimbo({ children, vez = 0 }: { children: ReactNode; vez?: number }) {
  const raiz = useRef<HTMLSpanElement>(null)
  useMovimento(raiz, () => {
    if (vez === 0) return
    createTimeline()
      .add('.dv-carimbo-tinta', { scale: [1.7, 1], opacity: [.35, 1], duration: TEMPO.toque, ease: CURVA.bater })
      .add('.dv-carimbo-tinta', { y: [{ to: 2, duration: 40 }, { to: 0, duration: TEMPO.curto }] })
  }, [vez])
  return <span ref={raiz} className="dv-carimbo"><strong className="dv-carimbo-tinta"><Moldura desenho={CARIMBO} />{children}</strong></span>
}
