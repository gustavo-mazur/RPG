// Botão e janela da foto no desenho da folha 30, que as peças comuns não têm.
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BOTAO_FOTO, FOCO_BOTAO, FOCO_ESCADA, MOLDURA_ESCADA, RECORTE_ESCADA } from './formas'

/** Placa escura com aro de metal e um parafuso em cada canto. */
export function BotaoFoto({ children, disabled, ...nativo }: ComponentProps<'button'>) {
  return <button type="button" {...nativo} disabled={disabled} className={`dv-nativo dv-credencial-botao ${disabled ? 'dv-desligada' : ''}`}>
    <Moldura desenho={FOCO_BOTAO} className="dv-foco" />
    <span className="dv-credencial-tampo">
      <Moldura desenho={BOTAO_FOTO} />
      {[20, -30, -15, 40].map((giro, i) => <ParafusoForte key={i} tamanho={18} giro={giro} />)}
      <span>{children}</span>
    </span>
  </button>
}

/** Moldura em três degraus por canto, em volta da `JanelaFoto`. */
export const JanelaEscada = ({ children }: { children: ReactNode }) =>
  <div className="dv-credencial-escada" style={{ '--recorte': RECORTE_ESCADA } as CSSProperties}>
    <Moldura desenho={FOCO_ESCADA} className="dv-foco" />
    {children}
    <Moldura desenho={MOLDURA_ESCADA} className="dv-credencial-escada-linhas" />
  </div>
