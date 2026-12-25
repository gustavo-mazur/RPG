'use client'

import { animate } from 'animejs/animation'
import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { CURVA } from '../movimento/tempos'
import { semMovimento } from '../movimento/semMovimento'

const trecho = (p: number, de: number, ate: number) => Math.min(1, Math.max(0, (p - de) / (ate - de)))
const PESO = cubicBezier(.55, .05, .3, 1)
const arco = (t: number) => Math.sin(Math.PI * t)

/** Abertura de 0 (lacrada) a 1 (aberta): o lacre cede e parte, a aba gira, a carta sobe e assenta. */
export function aoAbrir(p: number) {
  const afasta = CURVA.assentar(trecho(p, .1, .32)), cai = PESO(trecho(p, .14, .44))
  return {
    aperto: 1 - .06 * arco(trecho(p, 0, .1)),
    partido: p > .1,
    afasta, cai,
    /** As metades pesam: passam do ponto de repouso e voltam. */
    baque: arco(trecho(p, .24, .56)),
    /** Graus em volta da dobra de cima; passando de 90 a aba vai para trás da carta. */
    aba: 180 * PESO(trecho(p, .26, .6)),
    /** Fração do caminho da carta: 1 escondida, 0 no lugar. O negativo é o assentamento. */
    carta: 1 - CURVA.assentar(trecho(p, .56, .92)) - .008 * arco(trecho(p, .86, 1)),
    botoes: trecho(p, .82, 1),
  }
}

/** Entrada de 0 a 1: o canhoto rasga no picote (em .45 está só destacado), sai, e a carta desce. */
export function aoEntrar(r: number) {
  const solta = CURVA.assentar(trecho(r, .07, .4)), sai = CURVA.sair(trecho(r, .48, .74))
  return {
    puxa: arco(trecho(r, 0, .07)),
    rasgado: r > .06,
    solta, sai,
    desce: PESO(trecho(r, .66, 1)),
  }
}

/**
 * Leva um número até o alvo e chama `pintar` a cada passo, sempre a partir de onde estava:
 * um clique no meio do caminho inverte o movimento. Devolve se ainda está em curso.
 */
export function usePercurso(raiz: RefObject<HTMLElement | null>, alvo: number, duracao: number, pintar: (el: HTMLElement, v: number) => void) {
  const lugar = useRef(alvo)
  const [fim, setFim] = useState(alvo)
  useLayoutEffect(() => {
    const el = raiz.current
    if (!el) return
    const acabar = () => { lugar.current = alvo; pintar(el, alvo); setFim(alvo) }
    if (lugar.current === alvo || semMovimento()) return acabar()
    const t = { v: lugar.current }
    const anima = animate(t, {
      v: alvo, ease: 'linear', duration: duracao * Math.abs(alvo - t.v),
      onUpdate: () => { lugar.current = t.v; pintar(el, t.v) },
      onComplete: acabar,
    })
    return () => { anima.pause() }
  })
  return fim !== alvo
}
