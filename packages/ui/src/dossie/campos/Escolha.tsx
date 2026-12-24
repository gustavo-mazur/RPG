'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { CAMPO, ENCAIXE, FOCO, MARCA } from './formas'
import { juntar } from './logica'
import { Placa, type PropsDaPlaca } from './Placa'

/** Mostra o que foi escolhido e abre a janela. Quem abre é o `onClick`. */
export function CampoDeEscolha({ rotulo, erro, motivo, className, 'data-estado': estado, valor, vazio = 'Escolher', id: dado, ...nativo }:
  PropsDaPlaca & Omit<ComponentProps<'button'>, 'children' | 'value'> & { valor?: ReactNode; /** Texto sem escolha. */ vazio?: string }) {
  const proprio = useId(), id = dado ?? proprio
  return <Placa id={id} rotulo={rotulo} erro={erro} motivo={motivo} disabled={nativo.disabled} data-estado={estado} rotuloSolto
    className={`dv-campos-escolha ${className ?? ''}`}>
    <button type="button" aria-haspopup="dialog" {...nativo} id={id} className="dv-nativo dv-campos-entrada"
      aria-labelledby={`${id}-rotulo ${id}-valor`}
      aria-describedby={juntar(erro && `${id}-erro`, nativo.disabled && motivo && `${id}-motivo`)}>
      <span id={`${id}-valor`} data-vazio={!valor || undefined}>{valor || vazio}</span>
    </button>
  </Placa>
}

/** Caixa de marcar numa placa de uma linha, como "Em uso". */
export function CaixaDeMarcar({ rotulo, motivo, className = '', 'data-estado': estado, ...nativo }:
  Omit<ComponentProps<'input'>, 'children' | 'type'> & { rotulo: ReactNode; motivo?: string; 'data-estado'?: string }) {
  const id = useId()
  return <div className={`dv-campos-bloco ${nativo.disabled ? 'dv-desligada' : ''} ${className}`} data-estado={estado}>
    <label className="dv-campos-caixa dv-campos-marcar">
      <Moldura desenho={FOCO} className="dv-foco" />
      <Moldura desenho={CAMPO} />
      <span className="dv-campos-miolo">
        <Moldura desenho={ENCAIXE} />
        <ParafusoForte tipo="liso" tamanho={13} />
        <span className="dv-campos-quadro">
          <Moldura desenho={MARCA} />
          <input {...nativo} type="checkbox" className="dv-nativo" aria-describedby={juntar(nativo.disabled && motivo && id)} />
          <svg viewBox="0 0 24 24" aria-hidden><path d="M2 13.5L6.2 9.3L9.6 12.7L18.4 3.6L22.4 7.6L9.6 20.8Z" fill="var(--dv-tinta)" /></svg>
        </span>
        <span className="dv-campos-marca-nome">{rotulo}</span>
        <ParafusoForte tipo="liso" tamanho={13} />
      </span>
    </label>
    {nativo.disabled && motivo && <p className="dv-campos-notas"><span id={id}>{motivo}</span></p>}
  </div>
}
