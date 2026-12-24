import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { LINGUETA, PRESILHA } from './formas'

/** Trava lateral: a lingueta fica recolhida atrás do parafuso e sai girando nele. */
export const Trava = ({ lado }: { lado: 'e' | 'd' }) =>
  <span className="dv-campos-trava" data-lado={lado} aria-hidden>
    <span className="dv-campos-lingueta"><Moldura desenho={LINGUETA} /></span>
    <ParafusoForte tipo="fenda" tamanho={14} giro={lado === 'e' ? -35 : 40} />
  </span>

export const Presilha = () => <span className="dv-campos-presilha" aria-hidden><Moldura desenho={PRESILHA} /></span>
