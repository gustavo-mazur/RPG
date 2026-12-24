'use client'

import { createScope, type Scope } from 'animejs/scope'
import { useLayoutEffect, type DependencyList, type RefObject } from 'react'
import { CONSULTA_REDUZIR, PADRAO } from './tempos'

type Limpeza = () => void
type Raiz = RefObject<HTMLElement | SVGSVGElement | null>

/**
 * Cria as animações de um componente e as desfaz na limpeza.
 * Com movimento reduzido, `montar` não roda: vale o estado que o React desenhou.
 */
export function useMovimento(
  raiz: Raiz,
  montar: (escopo: Scope) => void | Limpeza,
  deps: DependencyList,
  reduzido?: () => void,
) {
  useLayoutEffect(() => {
    if (!raiz.current) return
    const escopo = createScope({
      root: raiz,
      defaults: PADRAO,
      mediaQueries: { reduzir: CONSULTA_REDUZIR },
    }).add(self => {
      if (!self) return
      if (self.matches.reduzir) return void reduzido?.()
      return montar(self)
    })
    return () => { escopo.revert() }
    // `montar` é recriada a cada render; quem chama declara as dependências.
  }, deps)
}
