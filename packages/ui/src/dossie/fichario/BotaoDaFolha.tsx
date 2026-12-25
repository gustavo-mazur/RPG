import type { ComponentProps } from 'react'
import { Moldura } from '../moldura/Moldura'
import { BOTAO, BOTAO_FOCO, BOTAO_FORTE } from './formas'

export function BotaoDaFolha({ forte, children, className = '', ...nativo }: ComponentProps<'button'> & { forte?: boolean }) {
  return <button type="button" {...nativo} className={`dv-nativo dv-fichario-botao ${forte ? 'dv-fichario-forte' : ''} ${className}`}>
    <Moldura desenho={BOTAO_FOCO} className="dv-foco" />
    <Moldura desenho={forte ? BOTAO_FORTE : BOTAO} />
    <span>{children}</span>
  </button>
}
