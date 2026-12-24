import type { ComponentProps } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ESPUMA } from './formas'
import { Estojo } from './Item'

/** Lugar livre no estojo, em tracejado. Abre a criação de um item. */
export function VagaDeItem({ rotulo = 'Item', className = '', disabled, ...nativo }:
  Omit<ComponentProps<'button'>, 'children'> & { rotulo?: string; 'data-estado'?: string }) {
  return <button type="button" {...nativo} disabled={disabled} className={`dv-nativo dv-itens dv-itens-vaga ${disabled ? 'dv-desligada' : ''} ${className}`}>
    <Estojo>
      <span className="dv-itens-espuma">
        <Moldura desenho={ESPUMA} />
        <svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden><path d="M14 2H186L198 14V106L186 118H14L2 106V14Z" /></svg>
        <b>+ {rotulo}</b>
      </span>
    </Estojo>
  </button>
}
