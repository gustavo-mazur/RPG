'use client'

import { useId, type CSSProperties, type ReactNode } from 'react'
import { IconeDado } from '../icones/Icone'
import type { Faces } from '../icones/geometria'
import { Moldura } from '../moldura/Moldura'
import { EscolhaDoConjunto } from './ConjuntoDeDados'
import { ENTRADA, ETIQUETA, FICHA, FICHA_FOCO, JANELA, LINHA } from './formas'

/** As fichas dos dados embaixo da bandeja, com o título e uma instrução curta. */
export function DadosDaRolagem({ titulo, nota, vazio, children, quantos, baixas = false }: {
  titulo: string
  nota?: string
  /** Quando não há dado nenhum. */
  vazio?: string
  quantos: number
  /** Sem a linha de rerrolar. */
  baixas?: boolean
  children: ReactNode
}) {
  return <>
    <header><h3>{titulo}</h3><EscolhaDoConjunto />{nota && <p>{nota}</p>}</header>
    {quantos ? <ul style={{ '--n': quantos } as CSSProperties} data-muitos={quantos > 6 || undefined} data-baixas={baixas || undefined}>{children}</ul>
      : <p className="dv-rolagem-sem-dados">{vazio}</p>}
  </>
}

export type PropsDadoDaRolagem = {
  faces: Faces
  /** De onde ele vem, como "Perícia". */
  origem?: string
  /** Nulo antes de rolar e enquanto o dado está no ar. */
  valor: number | null
  /** Sem valor lógico, a ficha não diz se o dado conta. */
  mantido?: boolean
  /** Um dado que a regra obriga a manter não troca. */
  aoTrocar?: () => void
  aoRerrolar?: () => void
  /** O que a rerrolagem custa, como "+1 Sobrecarga". */
  custoDeRerrolar?: string
  /** O dado físico, digitado pela pessoa. */
  digitar?: { valor: number | null; aoMudar: (valor: number | null) => void; primeiro?: boolean }
}

/** Ficha de um dado: a forma antes de rolar, o número depois. Escura quando ele conta no total. */
export function DadoDaRolagem({ faces, origem, valor, mantido, aoTrocar, aoRerrolar, custoDeRerrolar, digitar }: PropsDadoDaRolagem) {
  const id = useId()
  const nome = `d${faces}${origem ? `, ${origem}` : ''}`
  const conta = valor !== null && mantido !== undefined
  const miolo = <>
    <span className="dv-rolagem-origem"><b>d{faces}</b>{origem && <span>{origem}</span>}</span>
    <span className="dv-rolagem-face" data-valor={valor !== null || undefined}>
      {valor === null && <Moldura desenho={JANELA} />}
      {valor === null ? <IconeDado faces={faces} /> : <b>{valor}</b>}
    </span>
    {conta && <span className="dv-rolagem-conta"><Moldura desenho={LINHA} />{mantido ? 'Mantido' : 'Fora'}</span>}
  </>
  return <li className="dv-rolagem-dado" data-mantido={(conta && mantido) || (valor !== null && mantido === undefined) || undefined}>
    <Moldura desenho={FICHA} />
    {digitar ? <div className="dv-rolagem-miolo">
      <label htmlFor={id} className="dv-rolagem-origem"><b>d{faces}</b>{origem && <span>{origem}</span>}</label>
      <span className="dv-rolagem-face"><Moldura desenho={ENTRADA} />
        <input className="dv-nativo" id={id} inputMode="numeric" autoComplete="off" maxLength={2} aria-label={`Valor do ${nome}, de 1 a ${faces}`} placeholder="?"
          data-foco-inicial={digitar.primeiro || undefined} aria-invalid={digitar.valor !== null && (digitar.valor < 1 || digitar.valor > faces) || undefined}
          value={digitar.valor ?? ''} onChange={e => { const n = e.target.value.replace(/\D/g, ''); digitar.aoMudar(n ? Number(n) : null) }} />
      </span>
    </div>
      : aoTrocar ? <button type="button" className="dv-nativo dv-rolagem-miolo" aria-pressed={!!mantido} aria-label={`${nome}: ${valor}`} onClick={aoTrocar}>
        <Moldura desenho={FICHA_FOCO} className="dv-foco" />{miolo}
      </button>
        : <div className="dv-rolagem-miolo">{miolo}</div>}
    {aoRerrolar && <button type="button" className="dv-nativo dv-rolagem-rerrolar" aria-label={`Rerrolar o ${nome}${custoDeRerrolar ? `, ${custoDeRerrolar}` : ''}`} onClick={aoRerrolar}>
      <span><Moldura desenho={LINHA} />Rerrolar</span>
      {custoDeRerrolar && <small><Moldura desenho={ETIQUETA} />{custoDeRerrolar}</small>}
    </button>}
  </li>
}
