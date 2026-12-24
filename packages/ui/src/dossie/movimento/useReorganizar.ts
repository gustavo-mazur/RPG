'use client'

import { createLayout, type AutoLayout } from 'animejs/layout'
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { CONSULTA_REDUZIR, CURVA, TEMPO } from './tempos'

/**
 * FLIP para listas do React. Chame `registrar()` logo antes do `setState`
 * que muda a ordem; a animação parte depois do commit.
 */
export function useReorganizar(
  raiz: RefObject<HTMLElement | null>,
  filhos: string,
  chave: string,
) {
  const layout = useRef<AutoLayout | null>(null)
  const registrado = useRef(false)

  useLayoutEffect(() => {
    if (!raiz.current) return
    const novo = createLayout(raiz.current, {
      children: filhos,
      duration: TEMPO.medio,
      ease: CURVA.assentar,
      enterFrom: { transform: 'translateY(24px)', opacity: 0 },
      swapAt: { opacity: 1 },
    })
    layout.current = novo
    return () => {
      novo.revert()
      layout.current = null
      registrado.current = false
    }
  }, [raiz, filhos])

  useLayoutEffect(() => {
    if (!registrado.current) return
    registrado.current = false
    layout.current?.animate()
  }, [chave])

  return useCallback(() => {
    if (!layout.current || window.matchMedia(CONSULTA_REDUZIR).matches) return
    layout.current.record()
    registrado.current = true
  }, [])
}
