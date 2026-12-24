'use client'

import type { ReactNode, Ref } from 'react'
import type { Faces } from '../icones/geometria'
import { Moldura } from '../moldura/Moldura'
import { Parafuso } from '../pecas/Metal'
import { Divisoria } from '../pecas/Papel'
import { Rolete } from '../pecas/Rolete'
import { useGaveta } from '../pericia/useGaveta'
import { BANDEJA, FOCO_ATRIBUTO, PLAQUETA_ATRIBUTO } from './formas'
import { ClipeAtributo, Rebite } from './metais'
import { ATRIBUTOS, SinalAtributo, type NomeAtributo } from './SinalAtributo'

export type PropsAtributo = {
  atributo: NomeAtributo
  valor: number
  /** Dado que o atributo soma ao teste. Nulo vira um traço. */
  dado: Faces | null
  /** Com ação, a peça é um botão. Sem ela, só leitura. */
  aoEscolher?: () => void
  disabled?: boolean
  /** Prende a plaqueta levantada ou baixada. Sem valor, ela obedece ao ponteiro, ao foco e ao toque. */
  levantada?: boolean
}

/** Plaqueta presa em um clipe, folha 03. Levantada, mostra a bandeja com o dado por cima do que vier depois. */
export function Atributo({ atributo, valor, dado, aoEscolher, disabled = false, levantada: presa }: PropsAtributo) {
  const { aberta, eventos: { ref, ...eventos } } = useGaveta('.dv-atributo-bandeja', false, aoEscolher ?? (() => {}))
  const { nome, sigla } = ATRIBUTOS[atributo]
  const levantada = !disabled && (presa ?? aberta)
  const texto = `${nome} ${valor}, ${dado ? `dado d${dado}` : 'sem dado'}`
  const comum = { 'data-levantada': levantada || undefined, className: `dv-nativo dv-atributo ${disabled ? 'dv-desligada' : ''}` }

  const miolo = <>
    <span className="dv-atributo-bandeja" aria-hidden>
      <Moldura desenho={BANDEJA} /><Parafuso tipo="fenda" tamanho={7} /><b>{dado ? `d${dado}` : 'Sem dado'}</b><Parafuso tipo="fenda" tamanho={7} />
    </span>
    <span className="dv-atributo-placa" data-longo={valor > 9 || undefined} aria-hidden>
      <Moldura desenho={FOCO_ATRIBUTO} className="dv-foco" />
      <Moldura desenho={PLAQUETA_ATRIBUTO} />
      {[0, 1, 2, 3].map(i => <Rebite key={i} tamanho={5} />)}
      <SinalAtributo atributo={atributo} />
      <Divisoria />
      <span className="dv-atributo-sigla">{sigla}</span>
      <span className="dv-atributo-valor"><Rolete valor={valor} /></span>
      <span className="dv-atributo-dado">{dado ? `d${dado}` : '–'}</span>
    </span>
    <ClipeAtributo />
  </>
  if (aoEscolher) return <button type="button" ref={ref} {...eventos} {...comum} disabled={disabled} aria-label={texto}>{miolo}</button>
  // A mesma lógica de toque e ponteiro serve à versão de leitura, que não entra na ordem do Tab.
  const { onPointerEnter, onPointerLeave, onPointerDown, onClick } = eventos
  return <div ref={ref as unknown as Ref<HTMLDivElement>} {...{ onPointerEnter, onPointerLeave, onPointerDown, onClick }} {...comum} data-leitura>
    <span className="dv-oculto">{texto}</span>{miolo}
  </div>
}

/** Grade de 3 por 2. Cada filho é um `<li>`. */
export const Atributos = ({ rotulo = 'Atributos', children }: { rotulo?: string; children: ReactNode }) =>
  <ul className="dv-atributos" aria-label={rotulo}>{children}</ul>
