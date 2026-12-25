'use client'

import { animate } from 'animejs/animation'
import { cleanInlineStyles } from 'animejs/utils'
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { semMovimento } from './semMovimento'
import { CURVA, TEMPO } from './tempos'

/**
 * Os itens da lista deslizam para o lugar novo quando `chave` muda. Chame o retorno logo antes do `setState`.
 * Não usa `useReorganizar`: o layout do anime.js apaga o estilo em linha das molduras de dentro.
 */
export function useArrumar(raiz: RefObject<HTMLElement | null>, itens: string, chave: string, duracao: number = TEMPO.medio) {
  const antes = useRef(new Map<Element, DOMRect>())
  useLayoutEffect(() => {
    antes.current.forEach((de, el) => {
      if (!el.isConnected) return
      const para = el.getBoundingClientRect()
      const x = de.left - para.left, y = de.top - para.top
      if (x || y) animate(el as HTMLElement, { x: [x, 0], y: [y, 0], duration: duracao, ease: CURVA.assentar, onComplete: cleanInlineStyles })
    })
    antes.current.clear()
  }, [chave])
  return useCallback(() => {
    if (semMovimento()) return
    raiz.current?.querySelectorAll(itens).forEach(el => antes.current.set(el, el.getBoundingClientRect()))
  }, [raiz, itens])
}
