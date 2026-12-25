'use client'

import type { JSAnimation } from 'animejs/animation'
import { createTimeline, type Timeline } from 'animejs/timeline'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { CURVA } from '../movimento/tempos'
import { semMovimento } from '../movimento/semMovimento'
import type { SituacaoGaveta } from './tipos'

/** p: quanto a gaveta saiu (0 emperrada, 1 aberta). e: balanço da etiqueta, em graus. */
export function useGaveta(raiz: RefObject<HTMLElement | null>, situacao: SituacaoGaveta) {
  const agora = useRef({ p: situacao === 'aberta' ? 1 : 0, e: 0 })
  const antes = useRef(situacao)
  const anim = useRef<JSAnimation | Timeline | null>(null)

  const pintar = () => {
    const el = raiz.current
    if (!el) return
    const { p, e } = agora.current, x = -28 * p, y = 24 * p
    const svg = el.querySelector<SVGSVGElement>('.dv-avisos-arquivo')!
    svg.querySelector('[data-parte="frente"]')!.setAttribute('transform', `translate(${x} ${y}) rotate(${1.8 * (1 - p)} 1158 645)`)
    svg.querySelector('[data-parte="pastas"]')!.setAttribute('transform', `translate(${x * .7} ${y * .7})`)
    svg.querySelector('[data-parte="braco"]')!.setAttribute('transform', `translate(${x * .35} ${y * .35})`)
    const escala = svg.getBoundingClientRect().width / 364
    const preso = el.querySelector<HTMLElement>('.dv-avisos-pendurado')!
    preso.style.translate = `${x * escala}px ${y * escala}px`
    preso.style.rotate = `${e}deg`
  }

  useLayoutEffect(() => {
    const mudou = antes.current !== situacao
    antes.current = situacao
    anim.current?.cancel()
    const p = situacao === 'aberta' ? 1 : 0
    if (!mudou || semMovimento()) { Object.assign(agora.current, { p, e: 0 }); pintar(); return }
    pintar()
    anim.current = createTimeline({ onRender: pintar })
      .add(agora.current, { p, duration: 520, ease: CURVA.assentar })
      .add(agora.current, { e: [{ to: -5, duration: 150 }, { to: 3.5, duration: 190 }, { to: -1.5, duration: 160 }, { to: 0, duration: 140 }] }, 380)
    return () => { anim.current?.cancel() }
  }, [situacao])

  /** Puxa, anda um pouco, emperra e volta; a etiqueta balança atrás. */
  return () => {
    if (semMovimento() || antes.current === 'aberta') return
    anim.current?.cancel()
    anim.current = createTimeline({ onRender: pintar })
      .add(agora.current, { p: [{ to: -.08, duration: 90 }, { to: .42, duration: 160, ease: CURVA.bater }, { to: .3, duration: 70 }, { to: .38, duration: 70 }, { to: .38, duration: 160 }, { to: 0, duration: 260, ease: CURVA.assentar }] })
      .add(agora.current, { e: [{ to: 7, duration: 150 }, { to: -5, duration: 170 }, { to: 3, duration: 160 }, { to: -1.5, duration: 150 }, { to: 0, duration: 140 }] }, 250)
  }
}
