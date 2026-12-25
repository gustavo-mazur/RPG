'use client'

import { createTimeline } from 'animejs/timeline'
import { useRef } from 'react'
import { Moldura } from '../moldura/Moldura'
import { useMovimento } from '../movimento/useMovimento'
import { Gancho, Plaquinha } from './Ferragens'
import { FOCO_TIRA } from './formas'
import { Papel } from './Papel'
import { rotuloDaTira, type Linha, type Pendencia } from './texto'

type Props = {
  linha: Linha
  /** Há outras tiras: o gancho vazio se recolhe para elas subirem. */
  recolhe: boolean
  aoEscolher: (p: Pendencia) => void
  aoFim: (id: string) => void
  /** Só para a vitrine desenhar um estado parado. */
  estado?: 'cima' | 'foco'
}

/** Uma ordem pendurada. Resolvida, fica só o gancho, que balança. */
export function Tira({ linha, recolhe, aoEscolher, aoFim, estado }: Props) {
  const { p, atraso } = linha
  const saiu = linha.estado !== 'viva'
  const raiz = useRef<HTMLLIElement>(null)

  useMovimento(raiz, () => {
    if (linha.estado !== 'caindo') return
    const gancho = raiz.current!.querySelector<SVGElement>('[data-solto]')!
    const t = createTimeline({ delay: atraso, onComplete: () => aoFim(p.id) })
    t.add(gancho, { rotate: [{ from: 0, to: 24 }, { to: -15 }, { to: 8 }, { to: -3 }, { to: 0 }], duration: 460, ease: 'inOutSine' }, 100)
    if (recolhe) t.add(gancho, { scale: [1, 0], duration: 130, ease: 'inQuad' }, 580)
    else t.add(gancho, { scale: 1, duration: 40 }, 580)
  }, [saiu], () => { if (linha.estado === 'caindo') aoFim(p.id) })

  return <li ref={raiz} className="dv-pendencias-linha" data-id={p.id} data-saiu={saiu || undefined} data-estado={estado}>
    {!saiu && <Plaquinha />}
    <button type="button" className="dv-nativo dv-pendencias-tira" aria-label={rotuloDaTira(p)} disabled={saiu} onClick={() => aoEscolher(p)}>
      <Papel p={p} />
      <Moldura desenho={FOCO_TIRA} className="dv-foco" />
    </button>
    <Gancho solto={saiu} />
  </li>
}
