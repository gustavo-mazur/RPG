import type { ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Presilha, Trava } from './Ferragens'
import { ARO, ARO_P, CAMPO, CAMPO_P, ENCAIXE, ENCAIXE_P, ERRO, FOCO, FOCO_P } from './formas'

export type PropsDaPlaca = {
  rotulo: ReactNode
  /** Mensagem escrita numa etiqueta amarela. */
  erro?: string
  /** Por que está desligado. */
  motivo?: string
  /** Mesmo desenho em 58 px de altura, para telas com muitos campos. O contador sobe para a linha do rótulo. */
  compacto?: boolean
  /** Só para a galeria: `cima` ou `foco`. */
  'data-estado'?: string
  className?: string
}

/** A placa da folha 42: a de fora com o rótulo, a de dentro encaixada, travas, presilha e as notas embaixo. */
export function Placa({ id, rotulo, erro, motivo, disabled, contador, travas = true, presilha = true, rotuloSolto, ao_lado, compacto, children, className = '', 'data-estado': estado }:
  PropsDaPlaca & {
    id: string
    disabled?: boolean
    contador?: string
    travas?: boolean
    presilha?: boolean
    /** O rótulo não é um `label`: quem o liga ao controle é `aria-labelledby`. */
    rotuloSolto?: boolean
    /** Peça à direita da placa de dentro (as teclas do número). */
    ao_lado?: ReactNode
    children: ReactNode
  }) {
  const Rotulo = rotuloSolto ? 'span' : 'label'
  const conta = contador && <span className="dv-campos-contador" id={`${id}-contador`}>{contador}<span className="dv-oculto"> caracteres</span></span>
  return <div className={`dv-campos-bloco ${disabled ? 'dv-desligada' : ''} ${className}`} data-erro={erro ? true : undefined} data-compacto={compacto || undefined} data-estado={estado}>
    <div className="dv-campos-caixa">
      <Moldura desenho={compacto ? FOCO_P : FOCO} className="dv-foco" />
      <Moldura desenho={compacto ? CAMPO_P : CAMPO} />
      <Moldura desenho={compacto ? ARO_P : ARO} className="dv-campos-aro" />
      <span className="dv-campos-topo">
        <Rotulo className="dv-campos-rotulo" id={`${id}-rotulo`} title={compacto && typeof rotulo === 'string' ? rotulo : undefined} {...(!rotuloSolto && { htmlFor: id })}>{rotulo}</Rotulo>
        {erro && <span className="dv-campos-erro" id={`${id}-erro`}>
          <Moldura desenho={ERRO} /><ParafusoForte tipo="liso" tamanho={11} />{erro}<ParafusoForte tipo="liso" tamanho={11} />
        </span>}
        {compacto && conta}
      </span>
      <div className="dv-campos-fila">
        <div className="dv-campos-miolo">
          <Moldura desenho={compacto ? ENCAIXE_P : ENCAIXE} />
          {travas ? <Trava lado="e" /> : <ParafusoForte tipo="liso" tamanho={13} className="dv-campos-rebite" />}
          {children}
          {travas ? <Trava lado="d" /> : !ao_lado && <ParafusoForte tipo="liso" tamanho={13} className="dv-campos-rebite" />}
        </div>
        {ao_lado}
      </div>
      {presilha && <Presilha />}
    </div>
    {(motivo && disabled || contador && !compacto) && <p className="dv-campos-notas">
      {disabled && motivo && <span id={`${id}-motivo`}>{motivo}</span>}
      {!compacto && conta}
    </p>}
  </div>
}
