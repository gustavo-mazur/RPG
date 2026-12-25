'use client'

import { animate } from 'animejs/animation'
import { createTimeline } from 'animejs/timeline'
import { get } from 'animejs/utils'
import { useRef, type RefObject } from 'react'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

/** Ângulo entre −180 e 180. */
export const normalizar = (g: number) => ((g + 180) % 360 + 360) % 360 - 180

/**
 * O quadro vira no eixo horizontal. O React já trocou a face de frente; o corpo começa meia volta atrás,
 * de onde estava, e chega a zero. Clique no meio da virada continua do ângulo atual.
 */
export function useVirada(raiz: RefObject<HTMLElement | null>, virado: boolean) {
  const { vez } = useMudou(virado)
  const sobra = useRef(0)
  useMovimento(raiz, () => {
    const corpo = raiz.current?.querySelector<HTMLElement>('.dv-pendencias-corpo')
    if (!vez || !corpo) return
    const de = normalizar(sobra.current + 180) || 180
    const inteira = Math.abs(de) > 150
    const sinal = Math.sign(de)
    raiz.current!.dataset.virando = ''
    const t = createTimeline({ onComplete: () => { sobra.current = 0; delete raiz.current?.dataset.virando } })
    t.add(corpo, {
      rotateX: inteira ? [{ from: de, to: de + sinal * 7, duration: 110 }, { to: -sinal * 6, duration: 460 }, { to: 0, duration: 130 }] : [{ from: de, to: 0, duration: 420 }],
      ease: 'inOutQuad',
      onRender: () => { sobra.current = Number(get(corpo, 'rotateX', false)) || 0 },
    }, 0)
    // Afasta-se enquanto gira, para a quina de baixo não crescer para fora do lugar.
    animate(corpo, { scale: [{ to: .86, duration: 340 }, { to: 1, duration: 360 }], ease: 'inOutQuad' })
    return () => { delete raiz.current?.dataset.virando }
  }, [virado], () => { sobra.current = 0 })
}
