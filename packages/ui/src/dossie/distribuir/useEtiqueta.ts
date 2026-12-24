'use client'

import { animate } from 'animejs/animation'
import { get, set } from 'animejs/utils'
import { useRef, type RefObject } from 'react'
import type { NomeAtributo } from '../identidade/SinalAtributo'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'

/** Quanto a etiqueta desce para a cabeça da haste sair da argola. */
const SOLTA = 28

/** A etiqueta âmbar desengata, desliza até a outra coluna, engata com peso e balança pouco. */
export function useEtiqueta(raiz: RefObject<HTMLElement | null>, sobrecarga: NomeAtributo | null) {
  const { anterior, atual, vez } = useMudou(sobrecarga)
  /** Onde a etiqueta está, se o clique a apanhar no meio do caminho. */
  const onde = useRef<{ x: number; y: number } | null>(null)

  useMovimento(raiz, () => {
    if (!vez || !atual) return void (onde.current = null)
    const item = (a: NomeAtributo) => raiz.current!.querySelector<HTMLElement>(`[data-atributo="${a}"]`)
    const destino = item(atual), encaixe = destino?.querySelector('.dv-distribuir-encaixe'), aba = encaixe?.querySelector<HTMLElement>('.dv-distribuir-aba')
    if (!destino || !encaixe || !aba) return
    const base = raiz.current!.getBoundingClientRect()
    const lugar = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top } }
    const alvo = lugar(encaixe), velho = anterior && item(anterior)?.querySelector('.dv-distribuir-encaixe')
    const de = onde.current ?? (velho ? lugar(velho) : { x: alvo.x, y: alvo.y + SOLTA })
    const dx = de.x - alvo.x, dy = de.y - alvo.y, lado = -Math.sign(dx)
    set(aba, { x: dx, y: dy })
    animate(aba, {
      x: [{ from: dx, to: dx, duration: 140 }, { to: 0, duration: 340, ease: 'inOutQuad' }],
      y: [{ from: dy, to: onde.current ? dy : dy + SOLTA, duration: 140, ease: 'inQuad' }, { to: SOLTA, duration: 340, ease: 'inOutQuad' }, { to: -4, duration: 130, ease: 'outQuad' }, { to: 0, duration: 110, ease: 'inQuad' }],
      rotate: [{ from: 0, to: 0, duration: 140 }, { to: 8 * lado, duration: 170 }, { to: 3 * lado, duration: 170 }, { to: -6 * lado, duration: 240 }, { to: 3 * lado, duration: 200 }, { to: -1.2 * lado, duration: 170 }, { to: 0, duration: 140 }],
      onRender: () => { onde.current = { x: alvo.x + get(aba, 'x', false), y: alvo.y + get(aba, 'y', false) } },
      onComplete: () => { onde.current = null },
    })
    const fio = destino.querySelector('.dv-distribuir-fio')
    if (fio) animate(fio, { opacity: [{ from: 0, to: 0, duration: 600 }, { to: 1, duration: 160 }] })
  }, [vez], () => { onde.current = null })
}
