'use client'

import { createTimeline } from 'animejs/timeline'
import type { RefObject } from 'react'
import { flushSync } from 'react-dom'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'

/** Os dois gestos da ferragem: o cadeado que solta e a presilha que fecha. `vez` conta as trocas de estado. */
export function useGestos({ raiz, vez, caindo, fechando, anterior, setCaiu, setPresa }: {
  raiz: RefObject<HTMLLIElement | null>
  vez: number
  caindo: boolean
  fechando: boolean
  anterior: string
  setCaiu: (vez: number) => void
  setPresa: (vez: number) => void
}) {
  // O arco salta, o cadeado gira, cai e sai; só então o requisito some.
  useMovimento(raiz, () => {
    if (!caindo) return
    const cabeca = raiz.current!.querySelector<HTMLElement>('.dv-estante-cabeca')!
    cabeca.style.minHeight = `${cabeca.offsetHeight}px`
    const escrito = raiz.current!.querySelector<HTMLElement>('.dv-estante-falta')
    const nomeEl = raiz.current!.querySelector<HTMLElement>('.dv-estante-nome')!
    const linha = createTimeline({
      // O requisito sai do HTML e o nome volta ao lugar no mesmo quadro.
      onComplete: () => {
        flushSync(() => setCaiu(vez))
        nomeEl.style.transform = ''
      },
    })
      .add('.dv-estante-queda', { translateY: [0, 2], duration: TEMPO.toque })
      .add('.dv-estante-arco', { translateY: [0, -11], duration: TEMPO.curto, ease: CURVA.bater })
      .add('.dv-estante-queda', { translateY: [2, 0], rotate: [0, -17], duration: TEMPO.medio })
      .add('.dv-estante-queda', { translateY: [0, 96], rotate: [-17, 34], duration: TEMPO.longo, ease: CURVA.sair })
      .add('.dv-estante-chapa, .dv-estante-queda', { opacity: [1, 0], duration: TEMPO.curto }, `-=${TEMPO.curto}`)
    if (escrito) linha
      .add(escrito, { opacity: [1, 0], duration: TEMPO.curto })
      .add(nomeEl, { translateY: [0, escrito.offsetHeight / 2], duration: TEMPO.curto })
  }, [vez], () => setCaiu(vez))

  // A pasta entra, a presilha gira no pino e fecha com um tranco; aí a pasta escurece.
  useMovimento(raiz, () => {
    if (!fechando) return
    const antes = anterior === 'bloqueada' ? 900 : 0
    const batida = antes + TEMPO.curto + TEMPO.medio
    createTimeline({ onComplete: () => setPresa(vez) })
      .add('.dv-estante-ficha', { translateX: [9, 0], duration: TEMPO.curto }, antes)
      .add('.dv-estante-presilha', { perspective: [260, 260], rotateY: [104, 0], duration: TEMPO.medio, ease: CURVA.bater }, antes + TEMPO.curto)
      .call(() => setPresa(vez), batida)
      .add('.dv-estante-ficha, .dv-estante-presilha', { translateX: [{ to: -4, duration: 60 }, { to: 1.5, duration: 70 }, { to: 0, duration: 80 }] }, batida)
  }, [vez], () => setPresa(vez))
}
