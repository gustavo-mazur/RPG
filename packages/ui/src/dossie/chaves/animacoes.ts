// Chamadas dentro do `useMovimento` do nicho: os seletores valem só para ele.
import { createTimeline } from 'animejs/timeline'
import { CURVA } from '../movimento/tempos'

const CHAVE = '[data-p=chave]', ETIQUETA = '[data-p=etiqueta]', GANCHO = '[data-p=gancho]'
const E = '[data-p=mand-e]', D = '[data-p=mand-d]'

/** A chave desce, a argola passa pelo gancho e assenta balançando; a etiqueta vem atrasada. 900 ms. */
export function pendurar() {
  createTimeline()
    .add(CHAVE, { y: [-120, 6], opacity: { from: 0, to: 1, duration: 90 }, duration: 260, ease: CURVA.sair }, 0)
    .add(CHAVE, { y: [6, 0], duration: 90 }, 260)
    .add(CHAVE, { rotate: [{ from: 0, to: 2.2 }, { to: -1.6 }, { to: .8 }, { to: 0 }], duration: 520, ease: 'inOutSine' }, 300)
    .add(ETIQUETA, { rotate: [{ from: 0, to: 5 }, { to: -2 }, { to: 1 }, { to: 0 }], duration: 560, ease: 'inOutSine' }, 340)
}

/** Mandíbulas entram, mordem, a haste parte, elas recuam, os pedaços caem e o gancho balança. 1150 ms. */
export function cortar(aoFim: () => void) {
  createTimeline({ onComplete: aoFim })
    .add(E, { x: [-110, -18], duration: 230, ease: CURVA.assentar }, 0)
    .add(D, { x: [-110, -18], duration: 230, ease: CURVA.assentar }, 0)
    .add(E, { x: [-18, -4], duration: 90, ease: CURVA.bater }, 270)
    .add(D, { x: [-18, -4], duration: 90, ease: CURVA.bater }, 270)
    .set('[data-p=inteira]', { opacity: 0 }, 360)
    .set('[data-p=cima], [data-p=baixo]', { opacity: 1 }, 360)
    .add('[data-p=baixo]', { y: [0, 7], rotate: [0, -8], duration: 90 }, 360)
    .add('[data-p=cima]', { y: [0, -5], rotate: [0, 4], duration: 90 }, 360)
    .add(E, { x: -110, duration: 190, ease: CURVA.sair }, 450)
    .add(D, { x: -110, duration: 190, ease: CURVA.sair }, 450)
    .add('[data-p=baixo]', { x: -16, y: 220, rotate: -76, duration: 460, ease: CURVA.sair }, 480)
    .add(CHAVE, { x: 12, y: 350, rotate: 30, duration: 540, ease: CURVA.sair }, 560)
    .add(GANCHO, { rotate: [{ from: 0, to: 16 }, { to: -11 }, { to: 6 }, { to: -2 }, { to: 0 }], duration: 480, ease: 'inOutSine' }, 660)
}
