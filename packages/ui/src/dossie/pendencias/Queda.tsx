'use client'

import { createTimeline } from 'animejs/timeline'
import { useRef } from 'react'
import { useMovimento } from '../movimento/useMovimento'
import { Gancho } from './Ferragens'
import { Pedaco } from './Papel'
import type { Pendencia } from './texto'

export type Lugar = { chave: string; p: Pendencia; atraso: number; top: number; left: number; width: number; height: number }

/** O papel que sai do gancho, por cima da lista: puxa, rasga no ilhó e cai em dois pedaços. */
export function Queda({ lugar, aoFim }: { lugar: Lugar; aoFim: (chave: string) => void }) {
  const { chave, p, atraso, ...caixa } = lugar
  const raiz = useRef<HTMLDivElement>(null)

  useMovimento(raiz, () => {
    const corpo = '[data-lado=corpo]', toco = '[data-lado=toco]'
    // Quanto falta até o pé, com sobra para o papel inclinado.
    const fundo = raiz.current!.parentElement!.clientHeight - lugar.top + 90
    createTimeline({ delay: atraso, onComplete: () => aoFim(chave) })
      // Preparação: o papel é puxado contra o arame.
      .add([corpo, toco], { x: [0, 5], y: [0, 3], duration: 90, ease: 'outQuad' }, 0)
      // Rasga: o gancho fica, os pedaços se separam.
      .set('.dv-pendencias-gancho', { opacity: 0 }, 90)
      .set('.dv-pendencias-rasgo, .dv-pendencias-fios', { opacity: 1 }, 90)
      .add(corpo, { x: [{ to: 14, duration: 90 }, { to: 26, duration: 410 }], duration: 500 }, 90)
      // Acelera até sumir pelo pé do quadro, sempre opaco: quem recorta é a camada.
      .add(corpo, { y: [3, fundo], rotate: [0, 13], duration: 500, ease: 'inQuad' }, 90)
      .add(toco, { x: [5, -10], rotate: [0, -24], duration: 470, ease: 'outQuad' }, 90)
      .add(toco, { y: [3, fundo], duration: 470, ease: 'inQuad' }, 90)
  }, [], () => aoFim(chave))

  return <div ref={raiz} className="dv-pendencias-queda" style={caixa}>
    <Pedaco p={p} lado="corpo" />
    <Pedaco p={p} lado="toco" />
    <Gancho />
  </div>
}
