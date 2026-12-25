'use client'

import { animate, type JSAnimation } from 'animejs/animation'
import { createTimeline } from 'animejs/timeline'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { CONSULTA_REDUZIR, CURVA } from '../movimento/tempos'
import { caminho, pinos, PLUGUE, type Formato } from './formas'
import type { SituacaoConexao } from './tipos'

/**
 * Leva o plugue de onde ele estiver até a situação nova. Trocar no meio não dá salto:
 * a posição atual fica guardada e o caminho seguinte parte dela.
 */
export function useCabo(raiz: RefObject<HTMLElement | null>, situacao: SituacaoConexao) {
  // dx do plugue, balanço do cabo, trava (0 fora, 1 posta), giro dos parafusos e fiapo (1 solto).
  const agora = useRef({ dx: PLUGUE[situacao], b: 0, t: situacao === 'conectado' ? 1 : 0, g: 0, f: situacao === 'conectado' ? 0 : 1 })
  const antes = useRef(situacao)

  useLayoutEffect(() => {
    const el = raiz.current!, v = agora.current
    const todos = (parte: string) => el.querySelectorAll<SVGElement>(`[data-parte="${parte}"]`)
    const pintar = () => {
      el.querySelectorAll<SVGSVGElement>('.dv-avisos-cena').forEach(svg => {
        const d = caminho(svg.dataset.formato as Formato, v.dx, v.b)
        svg.querySelectorAll('[data-parte="cabo"]').forEach(p => p.setAttribute('d', d))
      })
      todos('plugue').forEach(e => e.setAttribute('transform', `translate(${v.dx} 0)`))
      todos('junto').forEach(e => e.setAttribute('transform', `translate(${v.dx} 0)`))
      todos('pinos').forEach(e => e.setAttribute('transform', `translate(562 0) scale(${pinos(v.dx)} 1) translate(-562 0)`))
      todos('trava').forEach(e => { e.setAttribute('transform', `translate(0 ${-(1 - v.t) * 170})`); e.setAttribute('opacity', v.t > 0 ? '1' : '0') })
      todos('rosca').forEach(e => e.setAttribute('transform', `rotate(${v.g})`))
      // Os fios recuam para dentro da capa antes de ela fechar.
      todos('fios').forEach(e => e.setAttribute('transform', `translate(722 227) scale(${v.f} ${v.f})`))
      todos('fiapo').forEach(e => e.setAttribute('opacity', `${Math.min(1, v.f * 4)}`))
    }
    const mudou = antes.current !== situacao
    antes.current = situacao
    const reduzir = window.matchMedia(CONSULTA_REDUZIR)
    let anims: { cancel: () => unknown }[] = []
    const ir = (alvo: object): JSAnimation => animate(v, { ...alvo, onRender: pintar } as never)
    const parar = () => { anims.forEach(a => a.cancel()); anims = [] }
    const montar = () => {
      parar()
      const fim = { dx: PLUGUE[situacao], b: 0, t: situacao === 'conectado' ? 1 : 0, g: 0, f: situacao === 'conectado' ? 0 : 1 }
      if (reduzir.matches || (!mudou && situacao !== 'reconectando')) { Object.assign(v, fim); pintar(); return }
      pintar()
      if (situacao === 'reconectando') {
        // A primeira chegada sai de onde o plugue estiver. Depois o ciclo (tenta, recua, espera)
        // começa e termina no mesmo ponto, para não saltar na repetição.
        anims = [ir({
          dx: -112, t: 0, f: 1, b: 0, duration: 520, ease: CURVA.assentar,
          onComplete: () => anims.push(createTimeline({ loop: true, onRender: pintar })
            .add(v, { dx: -138, duration: 420, ease: CURVA.assentar })
            .add(v, { dx: -162, duration: 150, ease: CURVA.bater })
            .add(v, { dx: -112, b: 7, duration: 360, ease: CURVA.assentar })
            .add(v, { b: 0, duration: 340 })
            .add(v, { dx: -112, duration: 800 })),
        })]
      } else if (situacao === 'conectado') {
        const t = createTimeline({ onRender: pintar })
          .add(v, { dx: Math.max(v.dx, -120), duration: 170, ease: CURVA.assentar })
          .add(v, { dx: PLUGUE.conectado - 6, duration: 230, ease: CURVA.bater })
          .add(v, { dx: PLUGUE.conectado, duration: 160, ease: CURVA.assentar })
          .add(v, { b: [{ to: -10, duration: 140 }, { to: 4, duration: 140 }, { to: 0, duration: 140 }] }, 400)
          .add(v, { t: 1, duration: 260, ease: CURVA.bater }, 520)
          .add(v, { g: [0, 360], duration: 360, ease: CURVA.assentar }, 760)
          .add(v, { f: 0, duration: 420, ease: CURVA.assentar }, 880)
        anims = [t]
      } else {
        // Primeiro a trava sai; depois o puxão, e o cabo balança até assentar.
        const soltar = v.t > 0 ? 160 : 0
        anims = [
          ir({ t: 0, duration: 160, ease: CURVA.sair }),
          ir({ f: 1, duration: 220, delay: soltar + 80 }),
          ir({ dx: [{ to: v.dx - 8, duration: 90 }, { to: 12, duration: 220, ease: CURVA.assentar }, { to: 0, duration: 200 }], delay: soltar }),
          ir({ b: [{ to: 18, duration: 180 }, { to: -12, duration: 190 }, { to: 6, duration: 160 }, { to: 0, duration: 150 }], delay: soltar + 200 }),
        ]
      }
    }
    montar()
    reduzir.addEventListener('change', montar)
    return () => { reduzir.removeEventListener('change', montar); parar() }
  }, [situacao])
}
