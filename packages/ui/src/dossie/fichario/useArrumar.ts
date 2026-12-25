'use client'

import { animate } from 'animejs/animation'
import { cleanInlineStyles } from 'animejs/utils'
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { CONSULTA_REDUZIR, CURVA, TEMPO } from '../movimento/tempos'

/** As placas deslizam para o lugar novo (FLIP sem `useReorganizar`, que apaga o recorte das molduras). */
export function useArrumar(raiz: RefObject<HTMLElement | null>, chave: string) {
  const antes = useRef(new Map<Element, DOMRect>())
  useLayoutEffect(() => {
    antes.current.forEach((de, el) => {
      if (!el.isConnected) return
      const y = de.top - el.getBoundingClientRect().top
      if (y) animate(el as HTMLElement, { y: [y, 0], duration: TEMPO.medio, ease: CURVA.assentar, onComplete: cleanInlineStyles })
    })
    antes.current.clear()
  }, [chave])
  return useCallback(() => {
    if (matchMedia(CONSULTA_REDUZIR).matches) return
    raiz.current?.querySelectorAll('.dv-fichario-item').forEach(el => antes.current.set(el, el.getBoundingClientRect()))
  }, [raiz])
}
