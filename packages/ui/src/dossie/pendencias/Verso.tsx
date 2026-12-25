import { forwardRef } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Gancho, Grampo, Visto } from './Ferragens'
import { PORCELANA } from './formas'

/** O verso da prancheta: nada pendente, com os ganchos vazios. */
export const Verso = forwardRef<HTMLHeadingElement, { oculto: boolean }>(function Verso({ oculto }, titulo) {
  return <div className="dv-pendencias-face" data-face="verso" inert={oculto} aria-hidden={oculto || undefined}>
    <Moldura desenho={PORCELANA} />
    <Grampo />
    {['se', 'sd', 'ie', 'id'].map(c => <ParafusoForte key={c} className={`dv-pendencias-canto-${c}`} tipo="liso" tamanho={16} />)}
    <div className="dv-pendencias-pronto">
      <div>
        <Visto />
        <span className="dv-pendencias-risco" aria-hidden />
        <h2 ref={titulo} tabIndex={-1}>Tudo pronto</h2>
      </div>
      <span className="dv-pendencias-fila" aria-hidden>{[0, 1, 2, 3, 4].map(i => <Gancho key={i} solto />)}</span>
    </div>
  </div>
})
