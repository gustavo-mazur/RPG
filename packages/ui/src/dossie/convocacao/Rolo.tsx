'use client'

import { animate } from 'animejs/animation'
import { useRef } from 'react'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

/** Altura de cada rolete quando o código não vale. Em unidades do desenho. */
export const DESALINHO = [-7, 5, -3, 8, -5, 7, -4, 2]

/** Rolete de um sinal do código. Quem sai leva a própria letra; quem entra vem de cima. */
export function Rolo({ letra, ativo }: { letra: string; ativo?: boolean }) {
  const { anterior, vez } = useMudou(letra)
  const raiz = useRef<HTMLSpanElement>(null)
  useMovimento(raiz, () => {
    if (vez === 0) return
    const [sai, entra] = raiz.current!.querySelectorAll('b')
    const de = letra ? -1 : 1
    animate(entra, { y: [`${de * 100}%`, '0%'], duration: TEMPO.medio, ease: CURVA.assentar })
    animate(sai, { y: ['0%', `${-de * 100}%`], duration: TEMPO.medio, ease: CURVA.assentar })
  }, [vez])
  return <span ref={raiz} className="dv-convocacao-rolo" data-ativo={ativo || undefined}>
    <svg viewBox="0 0 40 80" preserveAspectRatio="none" aria-hidden>
      <path className="dv-convocacao-rolo-corpo" d="M8 2H32L38 9V71L32 78H8L2 71V9Z" />
      <path fill="var(--dv-folha-sombra)" d="M4 10H36V16H4ZM4 62H36V70H4Z" />
      <path fill="var(--dv-folha-luz)" d="M4 16H36V22H4Z" />
      <path className="dv-convocacao-rolo-aro" d="M2 10H38M2 70H38" />
    </svg>
    <span className="dv-convocacao-janela">
      <b className="dv-convocacao-saindo">{vez ? anterior : ''}</b>
      <b key="letra">{letra}</b>
    </span>
  </span>
}
