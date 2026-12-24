// Os quatro gestos do módulo. O React desenha o estado final; daqui só se chega até ele.
import { animate } from 'animejs/animation'
import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { createScope } from 'animejs/scope'
import { cleanInlineStyles } from 'animejs/utils'
import { CONSULTA_REDUZIR, CURVA, TEMPO } from '../movimento/tempos'

const POUSAR = cubicBezier(.45, .05, .25, 1)

/** Desce pelo trilho, para um dedo acima das tomadas, empurra e o pente acende. */
export function animarChegada() {
  const folga = 'inset(0% -14px -40px -14px)'
  animate('.dv-implantes-corpo', {
    translateY: [{ from: '-92%', to: '-7%', duration: TEMPO.medio, ease: POUSAR }, { to: '-7%', duration: 70 }, { to: '0%', duration: TEMPO.toque, ease: CURVA.bater }],
    clipPath: [{ from: 'inset(92% -14px -40px -14px)', to: 'inset(7% -14px -40px -14px)', duration: TEMPO.medio, ease: POUSAR }, { to: 'inset(7% -14px -40px -14px)', duration: 70 }, { to: folga, duration: TEMPO.toque, ease: CURVA.bater }],
    onComplete: cleanInlineStyles,
  })
  animate('.dv-implantes-aceso', { opacity: [0, 1], duration: TEMPO.toque, delay: TEMPO.medio + 70 + TEMPO.toque, onComplete: cleanInlineStyles })
}

/** Quanto o módulo solto sobe, em fração da altura dele. O css usa o mesmo número. */
const SUBIDA = .66

/** Afunda para soltar a trava, sobe inclinado; um cabo estica e o outro arrebenta no fim do curso. */
export function animarRemocao(corpo: HTMLElement) {
  const sobe = TEMPO.toque, parte = sobe + 220
  animate(corpo, {
    translateY: [{ from: 0, to: 4, duration: sobe }, { to: -corpo.offsetHeight * SUBIDA, duration: TEMPO.longo, ease: POUSAR }],
    rotate: [{ from: 0, to: 0, duration: sobe }, { to: -5, duration: TEMPO.longo }],
    composition: 'replace', onComplete: cleanInlineStyles,
  })
  animate('.dv-implantes-cabo, .dv-implantes-inteiro', { scaleY: { from: .3, to: 1 }, duration: TEMPO.medio, delay: sobe, onComplete: cleanInlineStyles })
  animate('.dv-implantes-inteiro', { opacity: [{ from: 1, to: 1, duration: parte }, { to: 0, duration: 1 }], onComplete: cleanInlineStyles })
  animate('.dv-implantes-partido, .dv-implantes-toco', { opacity: [{ from: 0, to: 0, duration: parte }, { to: 1, duration: 1 }], onComplete: cleanInlineStyles })
  animate('.dv-implantes-partido', { rotate: [{ from: -24, to: -24, duration: parte }, { to: 12, duration: TEMPO.curto }, { to: -5, duration: TEMPO.toque }, { to: 0, duration: TEMPO.toque }], onComplete: cleanInlineStyles })
  animate('.dv-implantes-fio', { rotate: { from: (el: unknown) => -Number((el as HTMLElement).dataset.lado) * 26, to: 0 }, duration: TEMPO.medio, delay: parte, onComplete: cleanInlineStyles })
  animate('.dv-implantes-toco', { rotate: [{ from: 30, to: 30, duration: parte }, { to: -14, duration: TEMPO.curto }, { to: 0, duration: TEMPO.curto }], onComplete: cleanInlineStyles })
  animate('.dv-implantes-acoes', { opacity: { from: 0, to: 1 }, translateY: { from: 10, to: 0 }, duration: TEMPO.curto, delay: parte, onComplete: cleanInlineStyles })
}

/** Roda o gesto de saída e só então avisa quem chama. Com movimento reduzido, avisa na hora. */
function antesDeAvisar(raiz: HTMLElement | null, duracao: number, gesto: () => { revert: () => unknown }[], avisar: () => void) {
  if (!raiz || raiz.dataset.ocupado || window.matchMedia?.(CONSULTA_REDUZIR).matches !== false) return void (raiz?.dataset.ocupado || avisar())
  raiz.dataset.ocupado = 'sim'
  let feitos: { revert: () => unknown }[] = []
  const escopo = createScope({ root: raiz }).add(() => { feitos = gesto() })
  window.setTimeout(() => {
    delete raiz.dataset.ocupado
    avisar()
    // Se quem chama não mudar nada, a peça volta ao que o React desenhou.
    requestAnimationFrame(() => { feitos.forEach(f => f.revert()); escopo.revert() })
  }, duracao)
}

/** Cancelar: os cabos se emendam, o módulo desce por cima deles, aperta e assenta. */
export const animarVolta = (raiz: HTMLElement | null, corpo: HTMLElement | null, avisar: () => void) => antesDeAvisar(raiz, 440, () => {
  animate('.dv-implantes-partido, .dv-implantes-toco, .dv-implantes-acoes', { opacity: 0, duration: 80 })
  animate('.dv-implantes-inteiro', { opacity: 1, duration: 80 })
  animate('.dv-implantes-cabo, .dv-implantes-inteiro', { scaleY: .3, duration: TEMPO.medio, delay: 80, ease: CURVA.sair })
  if (!corpo) return []
  const alto = -corpo.offsetHeight * SUBIDA
  return [animate(corpo, {
    translateY: [{ from: alto, to: alto - 5, duration: 70 }, { to: 3, duration: 250, ease: CURVA.sair }, { to: 0, duration: TEMPO.toque }],
    rotate: [{ from: -5, to: -5, duration: 70 }, { to: 0, duration: 250 }],
    composition: 'replace',
  })]
}, avisar)

/** Confirmar: o módulo termina de sair, sumindo por uma fenda na altura em que estava. */
export const animarSaida = (raiz: HTMLElement | null, corpo: HTMLElement | null, avisar: () => void) => antesDeAvisar(raiz, 340, () => {
  animate('.dv-implantes-cabos, .dv-implantes-acoes', { opacity: 0, duration: TEMPO.toque })
  if (!corpo) return []
  const h = corpo.offsetHeight, alto = -h * SUBIDA
  return [animate(corpo, {
    translateY: [{ from: alto, to: alto + 6, duration: 80 }, { to: alto - h, duration: 250, ease: CURVA.sair }],
    rotate: [{ from: -5, to: -5, duration: 80 }, { to: -5, duration: 250 }],
    clipPath: [{ from: 'inset(-20px -20px -20px -20px)', to: 'inset(-20px -20px -20px -20px)', duration: 80 }, { to: `inset(${h + 20}px -20px -20px -20px)`, duration: 250, ease: CURVA.sair }],
    composition: 'replace',
  })]
}, avisar)
