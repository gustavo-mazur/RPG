import { createTimeline, type Timeline } from 'animejs/timeline'
import { CURVA } from '../movimento/tempos'

const E = '[data-lado=esquerdo]', D = '[data-lado=direito]', VOO = '.dv-suporte-voo'
const ALTO = -44, ABERTO = 56

/** Os ganchos abrem girando no parafuso: primeiro um, depois o outro. */
const abrir = (t: Timeline, em: number, primeiro = E) => {
  const segundo = primeiro === E ? D : E
  const lado = (s: string) => s === E ? ABERTO : -ABERTO
  t.add(primeiro, { rotate: [0, lado(primeiro)], duration: 150 }, em).add(segundo, { rotate: [0, lado(segundo)], duration: 150 }, em + 60)
}
/** Fecham um depois do outro, batendo no objeto. */
const fechar = (t: Timeline, em: number) => {
  t.add(E, { rotate: [ABERTO, 0], duration: 140, ease: CURVA.bater }, em).add(D, { rotate: [-ABERTO, 0], duration: 140, ease: CURVA.bater }, em + 110)
}
/** Desce, encosta, os ganchos fecham e o objeto balança um nada. 700 ms depois de `em`. */
const chegar = (t: Timeline, em: number) => {
  t.add(VOO, { opacity: [0, 1], duration: 80 }, em)
    .add(VOO, { y: [ALTO, 3], rotate: [-5, 0], duration: 220, ease: CURVA.sair }, em)
    .add(VOO, { y: [3, 0], duration: 90 }, em + 220)
  fechar(t, em + 230)
  t.add(VOO, { rotate: [{ from: 0, to: 2.2 }, { to: -1.2 }, { to: 0 }], duration: 240 }, em + 480)
}
/** Os ganchos soltam (direito primeiro) e o objeto sai por cima. 480 ms. */
const sair = (t: Timeline) => {
  abrir(t, 0, D)
  t.add(VOO, { y: [0, ALTO], rotate: [0, -6], duration: 270, ease: 'inOutQuad' }, 130)
    .add(VOO, { opacity: [1, 0], duration: 110 }, 370)
}

/** O React já desenhou o fim; aqui só o caminho até ele. */
export function animarLugar(antes: boolean, depois: boolean, aoFim: () => void) {
  const t = createTimeline({ onComplete: aoFim })
  t.set(VOO, { opacity: antes ? 1 : 0, y: antes ? 0 : ALTO }, 0)
  if (!antes) {
    abrir(t, 0)
    chegar(t, 210)
  } else if (!depois) {
    sair(t)
    t.set('.dv-suporte-vazio', { opacity: 0 }, 0).add('.dv-suporte-vazio', { opacity: [0, 1], duration: 160 }, 360)
    fechar(t, 500)
  } else {
    sair(t)
    chegar(t, 520)
  }
}
