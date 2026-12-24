'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type FocusEvent, type PointerEvent } from 'react'
import { reagir, type Gesto } from './gaveta'

/** Liga ponteiro, teclado e toque à gaveta. `gaveta` é o seletor da parte que sai de baixo. */
export function useGaveta(gaveta: string, escolhida: boolean, aoEscolher: () => void) {
  const [aberta, setAberta] = useState(false)
  const ultimo = useRef('')
  const raiz = useRef<HTMLButtonElement>(null)

  const agir = (gesto: Gesto) => {
    const r = reagir(gesto, { aberta, escolhida })
    setAberta(r.aberta)
    if (r.escolher) aoEscolher()
  }

  // No iPhone o botão tocado não recebe foco, então `blur` não basta para saber que a pessoa saiu.
  useEffect(() => {
    if (!aberta) return
    const fora = (e: globalThis.PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberta(false)
    }
    document.addEventListener('pointerdown', fora)
    return () => document.removeEventListener('pointerdown', fora)
  }, [aberta])

  return {
    aberta,
    eventos: {
      ref: raiz,
      onPointerEnter: (e: PointerEvent) => { if (e.pointerType !== 'touch') agir('ponteiro-entra') },
      onPointerLeave: (e: PointerEvent) => { if (e.pointerType !== 'touch') agir('ponteiro-sai') },
      onPointerDown: (e: PointerEvent) => { ultimo.current = e.pointerType },
      onFocus: (e: FocusEvent) => { if (e.target.matches(':focus-visible')) agir('foco-entra') },
      onBlur: () => agir('foco-sai'),
      onKeyDown: (e: KeyboardEvent) => {
        ultimo.current = ''
        if (e.key !== 'Escape' || !aberta) return
        // Esc fecha só a gaveta, e não a janela em volta dela.
        e.stopPropagation()
        agir('escape')
      },
      onClick: (e: MouseEvent) => {
        if (ultimo.current !== 'touch') return agir('acionar')
        agir((e.target as Element).closest(gaveta) ? 'tocar-gaveta' : 'tocar-placa')
      },
    },
  }
}
