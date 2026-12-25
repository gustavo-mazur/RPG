'use client'

import { createTimeline } from 'animejs/timeline'
import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { CURVA } from '../movimento/tempos'
import { semMovimento } from '../movimento/semMovimento'

/** Arranca pesado e chega devagar. */
const INERCIA = cubicBezier(0.5, 0, 0.25, 1)

/**
 * Leva o carro até `alvo` (índice da etapa): solta as garras, corre, passa um pouco, volta e fecha.
 * Só mexe em `--i` e `--g`, que alimentam `transform`. Um clique no meio parte de onde o carro está.
 */
export function useCarro(pista: RefObject<HTMLElement | null>, alvo: number) {
  const pose = useRef({ i: alvo, g: 0 })
  const linha = useRef<ReturnType<typeof createTimeline> | null>(null)
  const destino = useRef(alvo)

  useLayoutEffect(() => {
    const el = pista.current, o = pose.current
    if (!el || destino.current === alvo) return
    destino.current = alvo
    linha.current?.cancel()
    const aplicar = () => {
      el.style.setProperty('--i', String(o.i))
      el.style.setProperty('--g', String(o.g))
    }
    const largura = el.querySelector<HTMLElement>('.dv-trilho-etapa')?.offsetWidth || 1
    if (semMovimento() || o.i < 0 || alvo < 0) {
      o.i = alvo
      o.g = 0
      return aplicar()
    }
    aplicar()
    const sentido = Math.sign(alvo - o.i), passa = Math.min(16, largura * .12) / largura
    const corrida = Math.min(520, 230 + 60 * Math.abs(alvo - o.i))
    linha.current = createTimeline({ onUpdate: aplicar })
      .add(o, { g: 1, duration: 100, ease: CURVA.assentar })
      .add(o, { i: alvo + sentido * passa, duration: corrida, ease: INERCIA })
      .add(o, { i: alvo, duration: 140, ease: CURVA.assentar })
      .add(o, { g: -.25, duration: 90, ease: CURVA.bater })
      .add(o, { g: 0, duration: 80, ease: CURVA.assentar })
  }, [pista, alvo])
}
