import type { ComponentProps, ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Presilha } from './Ferragens'
import { BOTAO, BOTAO_FACE, BOTAO_FOCO } from './formas'

/** Os botões da folha 42: placa grossa que afunda na própria espessura. */
export function BotaoPlaca({ tom = 'claro', presilha = false, children, className = '', ...nativo }:
  Omit<ComponentProps<'button'>, 'children'> & { tom?: 'claro' | 'escuro' | 'vermelho'; presilha?: boolean; children: ReactNode }) {
  return <button type="button" {...nativo} data-tom={tom} className={`dv-nativo dv-campos-botao ${nativo.disabled ? 'dv-desligada' : ''} ${className}`}>
    <Moldura desenho={BOTAO_FOCO} className="dv-foco" />
    <Moldura desenho={BOTAO} />
    <span className="dv-campos-face">
      <Moldura desenho={BOTAO_FACE} />
      <ParafusoForte tipo="liso" tamanho={12} /><span>{children}</span><ParafusoForte tipo="liso" tamanho={12} />
    </span>
    {presilha && <Presilha />}
  </button>
}
