'use client'

import { useEffect, useRef } from 'react'
import { useMudou } from '../movimento/useMudou'
import { useAbertura } from './abertura'
import { Capa } from './Capa'
import { Dados, type PropsDados } from './Dados'
import { Garras } from './metais'
import { Retrato, type PropsRetrato } from './Retrato'

export type PropsCredencial = Omit<PropsDados, 'aoFechar' | 'virando' | 'inerte'> & Omit<PropsRetrato, 'editando' | 'enquadrando' | 'inerte'> & {
  aberta: boolean
  /** Sem ação, a credencial não fecha. */
  aoAlternar?: (aberta: boolean) => void
  /** Congela um momento da folha (`abrindo`, `virando` ou `enquadrando`). Só a galeria usa. */
  'data-estado'?: 'abrindo' | 'virando' | 'enquadrando'
}

/**
 * Credencial do Perfil, folha 30: um livro de capa dura preso por uma dobradiça.
 * A capa tem o tamanho de uma metade e o verso dela é a metade do retrato; os dados estão sempre por baixo.
 */
export function Credencial({ aberta, aoAlternar, foto, aoEscolherFoto, aoRemoverFoto, aoEnquadrar, 'data-estado': estado, ...resto }: PropsCredencial) {
  const raiz = useRef<HTMLElement>(null)
  const capa = useRef<HTMLButtonElement>(null)
  const { vez } = useMudou(aberta)
  const congelado = estado === 'abrindo' ? .5 : undefined
  const movendo = useAbertura(raiz, aberta, vez, congelado) || congelado !== undefined
  const montada = aberta || movendo
  const nome = resto.dados.nome.trim() || 'Sem nome'

  // O botão usado some com a troca; o foco segue para o lado de lá.
  useEffect(() => {
    if (vez === 0) return
    if (aberta) raiz.current?.focus({ preventScroll: true })
    else capa.current?.focus({ preventScroll: true })
  }, [vez, aberta])

  return <section ref={raiz} tabIndex={-1} className="dv-credencial" aria-label={`Credencial de ${nome}`}
    data-aberta={aberta} data-movendo={movendo || undefined} data-estado={estado}>
    <div className="dv-credencial-livro">
      <div className="dv-credencial-folhagiro">
        {montada && <Retrato foto={foto} aoEscolherFoto={aoEscolherFoto} aoRemoverFoto={aoRemoverFoto} aoEnquadrar={aoEnquadrar}
          editando={resto.editando} enquadrando={estado === 'enquadrando'} inerte={!aberta} />}
        {(!aberta || movendo) && <Capa ref={capa} nome={nome} aoAbrir={aberta ? undefined : () => aoAlternar?.(true)} />}
      </div>
      <div className="dv-credencial-dobradica" aria-hidden><i /><Garras /></div>
      {montada && <Dados {...resto} inerte={!aberta} virando={estado === 'virando'} aoFechar={aoAlternar && (() => aoAlternar(false))} />}
    </div>
  </section>
}
