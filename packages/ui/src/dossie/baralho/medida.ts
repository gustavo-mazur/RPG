'use client'

import { useLayoutEffect, type RefObject } from 'react'

/** Peso extra, repartido entre as colunas com pilha. Fixo: a largura das outras, e a altura da caixa, não mudam. */
const EXTRA = .45

/** Larguras das colunas: quem tem pilha fica mais largo; sem pilha nenhuma, o Ataque, como na folha. */
export function colunas(pilhas: readonly boolean[]) {
  const n = pilhas.filter(Boolean).length
  return pilhas.map((tem, i) => `minmax(0, ${1 + (n ? (tem ? EXTRA / n : 0) : (i ? 0 : EXTRA))}fr)`).join(' ')
}

/** Escala das cartas pela largura da caixa: a mesma em todos os compartimentos. */
export function useEscala(lista: RefObject<HTMLUListElement | null>) {
  useLayoutEffect(() => {
    const ul = lista.current
    if (!ul) return
    const medir = () => {
      const largura = ul.clientWidth, n = largura > 660 ? 4 : largura > 290 ? 2 : 1
      const coluna = largura / (n === 4 ? 4 + EXTRA : n)
      // 44 = barras de metal (14), aro do poço (6) e 12 de folga de cada lado.
      ul.style.setProperty('--z', String(Math.floor(Math.min(1.15, Math.max(.6, (coluna - 44) / 150)) * 100) / 100))
    }
    medir()
    const olho = new ResizeObserver(medir)
    olho.observe(ul)
    return () => olho.disconnect()
  }, [lista])
}
