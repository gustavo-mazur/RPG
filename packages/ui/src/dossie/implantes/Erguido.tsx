'use client'

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

/** Camada da baia onde o módulo solto é desenhado, fora da área que rola. Sem baia, ele sobe na própria célula. */
export const Camada = createContext<HTMLElement | null>(null)

/** Leva os filhos para a camada, exatamente por cima do encaixe `onde`, e acompanha a rolagem e o tamanho. */
export function Erguido({ onde, fora, children }: { onde: RefObject<HTMLElement | null>; fora?: boolean; children: ReactNode }) {
  const camada = useContext(Camada)
  const caixa = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = caixa.current, encaixe = onde.current
    if (!camada || !el || !encaixe) return
    const rola = encaixe.closest('ul')
    const acompanhar = () => {
      const de = camada.getBoundingClientRect(), a = encaixe.getBoundingClientRect(), r = rola?.getBoundingClientRect()
      Object.assign(el.style, {
        left: `${a.left - de.left}px`, top: `${a.top - de.top}px`, width: `${a.width}px`,
        // Rolado para fora da vista, o módulo não fica pairando sobre o cabeçalho ou a fita.
        visibility: r && r.height && (a.bottom < r.top + 20 || a.top > r.bottom - 20) ? 'hidden' : '',
      })
    }
    acompanhar()
    rola?.addEventListener('scroll', acompanhar, { passive: true })
    window.addEventListener('resize', acompanhar)
    return () => {
      rola?.removeEventListener('scroll', acompanhar)
      window.removeEventListener('resize', acompanhar)
    }
  })

  if (!camada) return <>{children}</>
  return createPortal(<div ref={caixa} className="dv-implantes-erguido" data-fora={fora || undefined}>
    <div className="dv-implantes-baia">{children}</div>
  </div>, camada)
}
