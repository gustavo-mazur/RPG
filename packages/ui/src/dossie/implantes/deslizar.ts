import { animate } from 'animejs/animation'
import { cleanInlineStyles } from 'animejs/utils'
import { CURVA, TEMPO } from '../movimento/tempos'

const COMUM = { duration: TEMPO.curto, ease: CURVA.assentar, onComplete: cleanInlineStyles }

/** Leva cada peça do lugar antigo ao novo, sem que nenhuma passe por cima de outra. */
export function deslizar(raiz: HTMLElement, lugares: ReadonlyMap<string, readonly [number, number]>) {
  raiz.querySelectorAll<HTMLElement>('[data-lugar]').forEach(el => {
    const de = lugares.get(el.dataset.lugar!)
    if (!de) return
    const x = de[0] - el.offsetLeft, y = de[1] - el.offsetTop
    if (!x && !y) return
    // Quem troca de fila ou abre lugar para um módulo novo atravessaria os vizinhos: aparece já no lugar.
    if (x < 0 || (x && y)) animate(el, { ...COMUM, opacity: [0, 1], delay: TEMPO.medio })
    else animate(el, { ...COMUM, translateX: [x, 0], translateY: [y, 0] })
  })
}
