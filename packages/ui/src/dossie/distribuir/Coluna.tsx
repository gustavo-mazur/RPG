'use client'

import type { ReactNode } from 'react'
import type { Faces } from '../icones/geometria'
import { ATRIBUTOS, SinalAtributo, type NomeAtributo } from '../identidade/SinalAtributo'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Rolete } from '../pecas/Rolete'
import { Argola, Dado, Entalhe, Haste } from './arte'
import { ABA, COLUNA, DADO, FIO_SOBRECARGA, VISOR } from './formas'
import { Pilha } from './Pilha'

export const Parafusos = () => <>{[40, -20, 65, 15].map((giro, i) => <ParafusoForte key={i} tipo="fenda" giro={giro} tamanho={14} />)}</>
export const Visor = ({ valor }: { valor: number }) =>
  <span className="dv-distribuir-visor" aria-hidden><Moldura desenho={VISOR} /><Rolete valor={valor} /></span>

export type PropsColuna = {
  atributo: NomeAtributo
  valor: number
  dado: Faces | null
  maximo: number
  naSobrecarga: boolean
  aoEscolherSobrecarga?: (atributo: NomeAtributo) => void
  /** Teclas do atributo, ou o laço do Ser. */
  children: ReactNode
}

/** Uma coluna: nome, pesos, número, controle, dado e o engate da Sobrecarga. */
export function Coluna({ atributo, valor, dado, maximo, naSobrecarga, aoEscolherSobrecarga, children }: PropsColuna) {
  const { nome } = ATRIBUTOS[atributo]
  return <li className="dv-distribuir-item" data-atributo={atributo} data-sobrecarga={naSobrecarga || undefined}>
    <div className="dv-distribuir-coluna">
      <Moldura desenho={COLUNA} />{naSobrecarga && <Moldura desenho={FIO_SOBRECARGA} className="dv-distribuir-fio" />}<Parafusos />
      <h3><SinalAtributo atributo={atributo} tamanho={18} />{nome}</h3>
      <span className="dv-oculto">{`${valor} ${valor === 1 ? 'ponto' : 'pontos'}, ${dado ? `dado d${dado}` : 'sem dado'}`}</span>
      <div className="dv-distribuir-medida"><Pilha valor={valor} maximo={maximo} daBandeja={atributo !== 'ser'} /><Visor valor={valor} /></div>
      {children}
      <span className="dv-distribuir-dado" data-vazio={!dado || undefined} aria-hidden>
        <Moldura desenho={DADO} />{dado ? <><Dado faces={dado} /><b>d{dado}</b></> : <span>sem dado</span>}
      </span>
    </div>
    <div className="dv-distribuir-encaixe">
      <Entalhe />
      {naSobrecarga
        ? <span className="dv-distribuir-aba">
          <Haste /><Moldura desenho={ABA} /><ParafusoForte tipo="liso" tamanho={14} /><b>Sobrecarga</b><ParafusoForte tipo="liso" tamanho={14} />
        </span>
        : aoEscolherSobrecarga && <button type="button" className="dv-nativo dv-distribuir-usar"
          aria-label={`Usar ${nome} na Sobrecarga`} onClick={() => aoEscolherSobrecarga(atributo)}>
          <span>Sobrecarga</span>
        </button>}
      <Argola />
    </div>
  </li>
}
