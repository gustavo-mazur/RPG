'use client'

import { animate } from 'animejs/animation'
import { cleanInlineStyles } from 'animejs/utils'
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { CONSULTA_REDUZIR, CURVA, TEMPO } from '../movimento/tempos'

/**
 * Os lugares deslizam para a posição nova depois de uma exclusão. Chame o retorno antes do `setState`.
 * Não usa `useReorganizar`: o layout do anime.js apaga o estilo em linha das molduras de dentro.
 */
export function useArrumar(raiz: RefObject<HTMLElement | null>, chave: string) {
  const antes = useRef(new Map<Element, DOMRect>())
  useLayoutEffect(() => {
    antes.current.forEach((de, el) => {
      if (!el.isConnected) return
      const para = el.getBoundingClientRect()
      const x = de.left - para.left, y = de.top - para.top
      if (x || y) animate(el as HTMLElement, { x: [x, 0], y: [y, 0], duration: TEMPO.longo, ease: CURVA.assentar, onComplete: cleanInlineStyles })
    })
    antes.current.clear()
  }, [chave])
  return useCallback(() => {
    if (window.matchMedia(CONSULTA_REDUZIR).matches) return
    raiz.current?.querySelectorAll('.dv-arquivo-lugar').forEach(el => antes.current.set(el, el.getBoundingClientRect()))
  }, [raiz])
}
