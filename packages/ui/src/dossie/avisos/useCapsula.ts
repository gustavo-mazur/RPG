'use client'

import { createTimeline, type Timeline } from 'animejs/timeline'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { CURVA } from '../movimento/tempos'
import { semMovimento } from '../movimento/semMovimento'
import { ESCONDIDA, PARADA } from './formas'
import type { SituacaoEnvio } from './tipos'

/**
 * A cápsula anda sempre para a mesa. Um salvamento novo no meio da entrega não a puxa de volta:
 * ela termina, entra na braçadeira e só então a próxima sai do aparelho.
 */
export function useCapsula(raiz: RefObject<HTMLElement | null>, situacao: SituacaoEnvio) {
  const agora = useRef({ p: PARADA[situacao] })
  const antes = useRef(situacao)
  const anim = useRef<Timeline | null>(null)

  useLayoutEffect(() => {
    const el = raiz.current!, v = agora.current
    const capsula = el.querySelector<HTMLElement>('.dv-avisos-capsula')!
    const pintar = () => capsula.style.setProperty('--p', `${v.p}`)
    const de = antes.current, presa = (s: SituacaoEnvio) => s === 'pendente' || s === 'falhou'
    // Solta da trava, a cápsula segue dali: não dá a volta para chegar ao meio do tubo.
    const alvo = situacao === 'salvando' && presa(de) ? Math.max(v.p, PARADA.salvando) : PARADA[situacao]
    antes.current = situacao
    // Âmbar só parada: andando, a cápsula é de metal e folha.
    const parar = () => capsula.toggleAttribute('data-parada', presa(situacao))
    anim.current?.cancel()
    anim.current = null
    if (de === situacao || semMovimento()) { v.p = alvo; pintar(); parar(); return }
    pintar()
    if (Math.abs(v.p - alvo) < .01) parar()
    else capsula.removeAttribute('data-parada')
    const t = createTimeline({ onRender: pintar, onComplete: parar })
    // Quem já está entregando termina a viagem antes de a próxima sair.
    if (v.p > 1.02 || (situacao !== 'salvo' && !presa(de) && v.p > alvo + .02)) {
      if (v.p < 1) t.add(v, { p: 1, duration: 420 * (1 - v.p) + 60, ease: CURVA.assentar })
      t.add(v, { p: 1.9, duration: 190, ease: CURVA.sair }).set(v, { p: ESCONDIDA })
    }
    const freia = situacao === 'pendente'
    // Pendente: a trava desce primeiro (CSS), a cápsula bate nela e recua um nada.
    if (freia) t.add(v, { p: alvo + .03, duration: 520, ease: CURVA.sair }, '+=40').add(v, { p: alvo, duration: 140, ease: CURVA.assentar })
    else t.add(v, { p: alvo, duration: situacao === 'salvo' ? 480 : 560, ease: CURVA.assentar }, de === 'pendente' ? '+=170' : undefined)
    anim.current = t
    return () => { t.cancel() }
  }, [situacao])
}
