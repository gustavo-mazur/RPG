import type { ComponentProps, ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BOTAO, BOTAO_FIO, BOTAO_FOCO } from './formas'

/** A placa de metal comprida da folha 41, com uma presilha em cada ponta. */
export function BotaoPlaca({ children, className = '', ...nativo }: ComponentProps<'button'> & { children: ReactNode }) {
  return <button type="button" {...nativo} className={`dv-nativo dv-avisos-botao ${className}`}>
    <span className="dv-avisos-foco"><Moldura desenho={BOTAO_FOCO} /></span>
    <span className="dv-avisos-tampa">
      <Moldura desenho={BOTAO} />
      <span className="dv-avisos-fio"><Moldura desenho={BOTAO_FIO} /></span>
      <i className="dv-avisos-ponta" /><ParafusoForte tipo="fenda" giro={-45} tamanho={22} />
      <span className="dv-avisos-rotulo">{children}</span>
      <ParafusoForte tipo="fenda" giro={-45} tamanho={22} /><i className="dv-avisos-ponta" />
    </span>
  </button>
}
