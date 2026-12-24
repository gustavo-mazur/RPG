import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { spring } from 'animejs/easings/spring'

/** Durações em milissegundos. `toque` e `curto` se repetem em tokens.css. */
export const TEMPO = { toque: 120, curto: 180, medio: 280, longo: 420, tracado: 700 } as const

/** Intervalo entre itens de um mesmo grupo. */
export const PASSO = { curto: 30, medio: 60 } as const

export const CURVA = {
  assentar: cubicBezier(0.2, 0.8, 0.2, 1),
  bater: cubicBezier(0.7, 0, 1, 0.6),
  sair: cubicBezier(0.4, 0, 1, 1),
  /** Só para o que a mão levanta. A mola define a própria duração e ignora `duration`. */
  carta: spring({ bounce: 0.2, duration: 260 }),
} as const

export const PADRAO = { duration: TEMPO.curto, ease: CURVA.assentar } as const
export const CONSULTA_REDUZIR = '(prefers-reduced-motion: reduce)'
