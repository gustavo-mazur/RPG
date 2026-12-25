'use client'

import { animate } from 'animejs/animation'
import { cleanInlineStyles } from 'animejs/utils'
import { useLayoutEffect, useRef, useState } from 'react'
import { CURVA } from '../movimento/tempos'
import { useMudou } from '../movimento/useMudou'
import { DesenhoDoPrendedor } from './Ferragens'
import { semMovimento } from '../movimento/semMovimento'

/**
 * Só se move quando `fixada` muda. Fixar: aperta a alça e abre a boca no alto, desce, morde.
 * Soltar: aperta, sobe com a boca aberta e some.
 */
export function Prendedor({ fixada }: { fixada: boolean }) {
  const { vez } = useMudou(fixada)
  const [saiu, setSaiu] = useState(0)
  const raiz = useRef<HTMLSpanElement>(null)
  const mostra = fixada || (vez > 0 && saiu !== vez)

  useLayoutEffect(() => {
    const el = raiz.current
    if (!vez || !el) return
    if (semMovimento()) { if (!fixada) setSaiu(vez); return }
    const alca = el.querySelector<SVGGElement>('.dv-fichario-alca')!, cima = el.querySelector<SVGGElement>('.dv-fichario-cima')!
    const vao = el.querySelector<SVGPathElement>('.dv-fichario-vao-da-boca')!
    // Unidades do desenho: 70 são uns 13 px na tela.
    const ABRE = 70, VAO = 1 + ABRE / 35
    const limpar = cleanInlineStyles
    const todas = fixada ? [
      animate(el, { y: [{ from: -22, to: -22, duration: 200 }, { to: 0, duration: 220, ease: CURVA.bater }, { to: 0, duration: 190 }], onComplete: limpar }),
      animate(alca, { y: [{ from: 0, to: -ABRE, duration: 170, ease: CURVA.assentar }, { to: -ABRE, duration: 320 }, { to: 0, duration: 90, ease: CURVA.bater }], scaleY: [{ from: 1, to: .84, duration: 170 }, { to: .84, duration: 320 }, { to: 1, duration: 120, ease: CURVA.assentar }], onComplete: limpar }),
      animate(cima, { y: [{ from: 0, to: -ABRE, duration: 170, ease: CURVA.assentar }, { to: -ABRE, duration: 320 }, { to: 0, duration: 90, ease: CURVA.bater }], onComplete: limpar }),
      animate(vao, { scaleY: [{ from: 1, to: VAO, duration: 170, ease: CURVA.assentar }, { to: VAO, duration: 320 }, { to: 1, duration: 90, ease: CURVA.bater }], onComplete: limpar }),
    ] : [
      animate(el, { y: [{ from: 0, to: 0, duration: 200 }, { to: -30, duration: 220, ease: CURVA.sair }], onComplete: () => setSaiu(vez) }),
      animate(alca, { y: { from: 0, to: -ABRE, duration: 160 }, scaleY: { from: 1, to: .84, duration: 160 } }),
      animate(cima, { y: { from: 0, to: -ABRE, duration: 160 } }),
      animate(vao, { scaleY: { from: 1, to: VAO, duration: 160 } }),
    ]
    return () => { todas.forEach(a => a.revert()) }
  }, [vez, fixada])

  return mostra ? <span ref={raiz} className="dv-fichario-prendedor" aria-hidden><DesenhoDoPrendedor /></span> : null
}
