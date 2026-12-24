'use client'

import { animate } from 'animejs/animation'
import { useRef } from 'react'
import { Moldura } from '../moldura/Moldura'
import { CURVA, TEMPO } from '../movimento/tempos'
import { useMovimento } from '../movimento/useMovimento'
import { useMudou } from '../movimento/useMudou'
import { Parafuso } from '../pecas/Metal'
import { BLINDAGEM } from './formas'

/** Placa de blindagem, folha 03. O número novo aparece na hora e assenta como chapa que cai no lugar. */
export function Defesa({ valor }: { valor: number }) {
  const raiz = useRef<HTMLDivElement>(null)
  const { anterior, vez } = useMudou(valor)
  useMovimento(raiz, () => {
    if (vez) animate('b', { y: [valor > anterior ? 9 : -9, 0], duration: TEMPO.curto, ease: CURVA.assentar })
  }, [vez])
  return <div ref={raiz} className="dv-defesa">
    <Moldura desenho={BLINDAGEM} />
    <Parafuso tipo="fenda" tamanho={10} /><Parafuso tipo="fenda" tamanho={10} />
    <span className="dv-oculto">Defesa {valor}</span>
    <b aria-hidden data-longo={String(valor).length > 2 || undefined}>{valor}</b>
    <span className="dv-defesa-nome" aria-hidden>Defesa</span>
  </div>
}
