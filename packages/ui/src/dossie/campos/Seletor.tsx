'use client'

import type { ComponentProps, CSSProperties } from 'react'
import { Segmentos } from '../botoes/Segmentos'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Presilha } from './Ferragens'
import { SELETOR, SELETOR_P } from './formas'

/** O `Segmentos` comum com o peso da folha 42: trilho de metal grosso e a presilha debaixo do escolhido. */
export function Seletor<T extends string>({ compacto, ...props }: ComponentProps<typeof Segmentos<T>> & { compacto?: boolean }) {
  const vaga = { '--n': props.opcoes.length, '--i': Math.max(0, props.opcoes.findIndex(o => o.id === props.valor)) } as CSSProperties
  return <div className={`dv-campos-seletor ${props.disabled ? 'dv-desligada' : ''}`} data-compacto={compacto || undefined} style={vaga}>
    <Moldura desenho={compacto ? SELETOR_P : SELETOR} />
    <ParafusoForte tipo="liso" tamanho={14} />
    <Segmentos {...props} />
    <ParafusoForte tipo="liso" tamanho={14} />
    <span className="dv-campos-corre" aria-hidden><Presilha /></span>
  </div>
}
