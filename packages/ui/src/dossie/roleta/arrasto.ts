'use client'

import { useRef, useState, type PointerEvent } from 'react'
import { curto, giroPara, maisPerto, MIOLO, RAIO, type Anel } from './formas'
import type { PropsAnel, Soltura } from './AnelDaRoleta'

type Gesto = { anel: Anel; el: HTMLElement; x: number; y: number; inicio: number; volta: number; andou: boolean }
const PARADA: Soltura = { vez: 0, de: 0 }

/** Girar arrastando: o anel é o que está debaixo do dedo. Só vira arrasto depois de 8 px, para o clique continuar valendo. */
export function useArrasto(aneis: Record<Anel, PropsAnel>) {
  const gesto = useRef<Gesto | null>(null)
  const engolir = useRef(false)
  const [solturas, setSolturas] = useState<Record<Anel, Soltura>>({ forma: PARADA, efeito: PARADA })

  const angulo = (e: PointerEvent<HTMLElement>) => {
    const c = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - c.left - c.width / 2, y = e.clientY - c.top - c.height / 2
    return { graus: Math.atan2(x, -y) * 180 / Math.PI, raio: Math.hypot(x, y) * 1000 / c.width }
  }

  function onPointerDown(e: PointerEvent<HTMLElement>) {
    engolir.current = false
    const { graus, raio } = angulo(e)
    const anel: Anel = raio > (RAIO.forma + RAIO.efeito) / 2 ? 'efeito' : 'forma'
    const el = e.currentTarget.querySelector<HTMLElement>(`[data-anel="${anel}"]`)
    if (!el || e.button !== 0 || raio < MIOLO || raio > 440 || aneis[anel].disabled || !aneis[anel].itens.length) return
    gesto.current = { anel, el, x: e.clientX, y: e.clientY, inicio: graus, volta: 0, andou: false }
  }
  function onPointerMove(e: PointerEvent<HTMLElement>) {
    const g = gesto.current
    if (!g || (!g.andou && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 8)) return
    if (!g.andou) { g.andou = true; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.dataset.arrastando = g.anel }
    g.volta = curto(angulo(e).graus - g.inicio)
    g.el.style.setProperty('--arrasto', `${g.volta}deg`)
  }
  function soltar(cancelado: boolean, mostrador: HTMLElement) {
    delete mostrador.dataset.arrastando
    const g = gesto.current
    gesto.current = null
    if (!g?.andou) return
    engolir.current = true
    g.el.style.removeProperty('--arrasto')
    const { itens, vagas, ativo, aoEscolher } = aneis[g.anel]
    setSolturas(s => ({ ...s, [g.anel]: { vez: s[g.anel].vez + 1, de: g.volta } }))
    if (cancelado) return
    const total = itens.length + vagas
    const item = itens[maisPerto(giroPara(itens.findIndex(i => i.id === ativo), total) + g.volta, total, itens.length)]
    if (item && item.id !== ativo) aoEscolher(item.id)
  }

  return {
    solturas,
    gestos: {
      onPointerDown, onPointerMove, onPointerUp: (e: PointerEvent<HTMLElement>) => soltar(false, e.currentTarget), onPointerCancel: (e: PointerEvent<HTMLElement>) => soltar(true, e.currentTarget),
      onClickCapture: (e: { stopPropagation: () => void; detail: number }) => { if (engolir.current && e.detail) e.stopPropagation(); engolir.current = false },
    },
  }
}
