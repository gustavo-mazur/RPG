'use client'

import { useId, useRef, type CSSProperties } from 'react'
import { Moldura } from '../moldura/Moldura'
import { cheio } from '../moldura/contorno'
import { useDeslize } from '../movimento/useDeslize'
import { Parafuso, Presilha } from '../pecas/Metal'
import { FORMAS, POCO, POCO_BORDA, POCO_FUNDO } from './formas'

type Opcao<T extends string> = { id: T; nome: string }

/** Escolha de uma entre poucas opções. São rádios nativos: as setas do teclado já funcionam. */
export function Segmentos<T extends string>({ rotulo, opcoes, valor, aoMudar, disabled = false, 'data-estado': estado }: {
  rotulo: string
  opcoes: readonly Opcao<T>[]
  valor: T
  aoMudar: (valor: T) => void
  disabled?: boolean
  'data-estado'?: string
}) {
  const nome = useId()
  const raiz = useRef<HTMLFieldSetElement>(null)
  const escolhida = opcoes.findIndex(o => o.id === valor)
  // Marca e opção dividem a mesma célula da grade: a marca tem sempre a largura do texto que cobre.
  const celula = (i: number): CSSProperties => ({ gridArea: `1 / ${i + 1}` })
  useDeslize(raiz, '.dv-segmento-marca', valor)

  return <fieldset ref={raiz} disabled={disabled} data-estado={estado}
    className={`dv-nativo dv-botao dv-segmentos ${disabled ? 'dv-desligada' : ''}`}>
    <legend className="dv-oculto">{rotulo}</legend>
    <Moldura desenho={FORMAS.segmentos.foco} className="dv-foco" />
    <Moldura desenho={FORMAS.segmentos.chassi} />
    <div className="dv-tampa">
      <Moldura desenho={FORMAS.segmentos.tampa} />
      {[0, 1, 2, 3].map(i => <Parafuso key={i} tamanho={6} />)}
      <div className="dv-poco">
        <Moldura desenho={POCO_FUNDO} />
        <div className="dv-poco-corte" style={{ clipPath: cheio(POCO) }}>
          {escolhida >= 0 && <i className="dv-segmento-marca" style={celula(escolhida)} aria-hidden />}
          {opcoes.map((o, i) => <label key={o.id} style={celula(i)} className="dv-segmento">
            <input type="radio" className="dv-oculto" name={nome} value={o.id} checked={o.id === valor} onChange={() => aoMudar(o.id)} />
            <span>{o.nome}</span>
          </label>)}
        </div>
        <Moldura desenho={POCO_BORDA} className="dv-poco-borda" />
      </div>
    </div>
    <Presilha />
  </fieldset>
}
