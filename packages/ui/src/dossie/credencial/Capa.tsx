import type { Ref } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { CAPA, ETIQUETA, FOCO_CAPA } from './formas'
import { Fecho, Garras } from './metais'

export const Parafusos = () => <>{[20, -15, -25, 35].map((giro, i) => <span key={i} className="dv-credencial-parafuso" data-canto={i}><ParafusoForte tamanho={24} giro={giro} /></span>)}</>

export const Ecee = () => <span className="dv-credencial-ecee"><Moldura desenho={ETIQUETA} />ECEE</span>

/** Face de fora da capa. Sem `aoAbrir`, está a caminho de abrir e não responde. */
export function Capa({ nome, aoAbrir, ref }: { nome: string; aoAbrir?: () => void; ref?: Ref<HTMLButtonElement> }) {
  return <button type="button" ref={ref} className="dv-nativo dv-credencial-capa" onClick={aoAbrir}
    aria-label={`Abrir credencial de ${nome}`} aria-hidden={!aoAbrir || undefined} tabIndex={aoAbrir ? undefined : -1}>
    <Moldura desenho={FOCO_CAPA} className="dv-foco" />
    <Moldura desenho={CAPA} /><i className="dv-credencial-lombo" /><Garras lado="direita" /><Parafusos /><Ecee /><Fecho />
  </button>
}
