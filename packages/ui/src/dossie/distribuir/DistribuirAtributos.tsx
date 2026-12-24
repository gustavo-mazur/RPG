'use client'

import { useRef } from 'react'
import type { Faces } from '../icones/geometria'
import { ATRIBUTOS, type NomeAtributo } from '../identidade/SinalAtributo'
import { Tecla } from '../identidade/Tecla'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Rolete } from '../pecas/Rolete'
import { Barra, Laco } from './arte'
import { Coluna, Parafusos } from './Coluna'
import { COLUNA, DADO, GRAMPO, TRILHO, VISOR } from './formas'
import { motivos } from './logica'
import { Peso } from './Pilha'
import { useEtiqueta } from './useEtiqueta'

export type AtributoDistribuido = { atributo: NomeAtributo; valor: number; dado: Faces | null }

export type PropsDistribuirAtributos = {
  /** Os atributos que recebem pontos, na ordem das colunas. */
  atributos: readonly AtributoDistribuido[]
  /** O Ser, já calculado. `nota` explica a conta, escrita embaixo. */
  ser: { valor: number; dado: Faces | null; nota?: string }
  livres: number
  minimo: number
  maximo: number
  sobrecarga?: NomeAtributo | null
  aoMudar: (atributo: NomeAtributo, valor: number) => void
  /** Sem ela, a Sobrecarga é só leitura. */
  aoEscolherSobrecarga?: (atributo: NomeAtributo) => void
}

/** Distribuir atributos, folha 35: cada ponto é um peso que cai na coluna. */
export function DistribuirAtributos({ atributos, ser, livres, minimo, maximo, sobrecarga, aoMudar, aoEscolherSobrecarga }: PropsDistribuirAtributos) {
  const comum = { maximo, aoEscolherSobrecarga }
  const raiz = useRef<HTMLElement>(null)
  useEtiqueta(raiz, sobrecarga ?? null)
  return <section ref={raiz} className="dv-distribuir" aria-label="Distribuir atributos">
    <ul>
      <li className="dv-distribuir-trilho" aria-hidden><Moldura desenho={TRILHO} />
        {[0, 1].map(i => <span key={i} className="dv-distribuir-grampo"><Moldura desenho={GRAMPO} /><ParafusoForte tamanho={14} giro={20} /><ParafusoForte tamanho={14} giro={-30} /></span>)}
      </li>
      <li className="dv-distribuir-item dv-distribuir-livres">
        <div className="dv-distribuir-coluna">
          <Moldura desenho={COLUNA} /><Parafusos />
          <h3>Pontos livres</h3>
          <span className="dv-distribuir-visor" role="status" aria-label={`Pontos livres: ${livres}`}><Moldura desenho={VISOR} /><Rolete valor={livres} /></span>
          <span className="dv-distribuir-bandeja" aria-hidden data-vazio={livres <= 0 || undefined} data-muitos={livres > 10 ? "muitos" : livres > 3 ? "varios" : undefined}>
            {livres > 0 ? <><Moldura desenho={DADO} />{Array.from({ length: livres }, (_, i) => <Peso key={i} />)}</> : 'Tudo distribuído'}
          </span>
        </div>
        <div className="dv-distribuir-encaixe" />
      </li>
      {atributos.map(({ atributo, valor, dado }) => {
        const { nome } = ATRIBUTOS[atributo], m = motivos(valor, { minimo, maximo, livres })
        const motivo = [m.menos, m.mais].filter(Boolean).join('. ')
        return <Coluna key={atributo} {...comum} atributo={atributo} valor={valor} dado={dado} naSobrecarga={sobrecarga === atributo}>
          <div className="dv-distribuir-teclas">
            <Tecla sinal="menos" rotulo={`Tirar 1 de ${nome}${m.menos && `: ${m.menos.toLowerCase()}`}`} disabled={!!m.menos} onClick={() => aoMudar(atributo, valor - 1)} />
            <Tecla sinal="mais" rotulo={`Somar 1 em ${nome}${m.mais && `: ${m.mais.toLowerCase()}`}`} disabled={!!m.mais} onClick={() => aoMudar(atributo, valor + 1)} />
          </div>
          <p className="dv-distribuir-motivo">{motivo}</p>
        </Coluna>
      })}
      <Coluna {...comum} atributo="ser" valor={ser.valor} dado={ser.dado} naSobrecarga={sobrecarga === 'ser'}>
        <div className="dv-distribuir-calculado">
          <Laco /><span>Calculado</span>
        </div>
      </Coluna>
    </ul>
    {ser.nota && <p className="dv-distribuir-nota">{ser.nota}</p>}
  </section>
}
