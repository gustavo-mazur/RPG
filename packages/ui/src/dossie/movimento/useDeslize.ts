'use client'

import { animate } from 'animejs/animation'
import { get } from 'animejs/utils'
import { useRef, type RefObject } from 'react'
import { TEMPO } from './tempos'
import { useMovimento } from './useMovimento'

type Lugar = { x: number; y: number }
const PARADO: Lugar = { x: 0, y: 0 }

/** De onde a peça parte: a distância até o lugar novo, mais o que faltava do movimento anterior. */
export const partida = (antes: Lugar, agora: Lugar, sobra: Lugar): Lugar =>
  ({ x: antes.x - agora.x + sobra.x, y: antes.y - agora.y + sobra.y })

/**
 * Peça que troca de lugar no CSS (`top` ou `left`) quando `chave` muda.
 * O React já a desenha no lugar novo; aqui ela só percorre o caminho, mesmo se for interrompida no meio.
 */
export function useDeslize(raiz: RefObject<HTMLElement | null>, alvo: string, chave: unknown, duracao: number = TEMPO.curto) {
  const lugar = useRef<Lugar | null>(null)
  const sobra = useRef(PARADO)

  /** Guarda o lugar atual e devolve o anterior. */
  const trocar = () => {
    const el = raiz.current?.querySelector<HTMLElement>(alvo)
    const antes = lugar.current
    const agora = lugar.current = el ? { x: el.offsetLeft, y: el.offsetTop } : null
    return { el, antes, agora }
  }

  useMovimento(raiz, () => {
    const { el, antes, agora } = trocar()
    if (!el || !antes || !agora) return
    const de = partida(antes, agora, sobra.current)
    if (!de.x && !de.y) return
    sobra.current = de
    animate(el, {
      x: [de.x, 0], y: [de.y, 0], duration: duracao,
      onRender: () => { sobra.current = { x: get(el, 'x', false), y: get(el, 'y', false) } },
      onComplete: () => { sobra.current = PARADO },
    })
  }, [chave], () => { trocar(); sobra.current = PARADO })
}
