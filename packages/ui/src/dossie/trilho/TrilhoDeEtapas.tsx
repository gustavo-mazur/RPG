'use client'

import { useId, useRef, type CSSProperties } from 'react'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { BARRA, BASE, CARRO, GARRA, JANELA, POSTE, VISOR } from './formas'
import { motivoTravado, type Etapa } from './logica'
import { Placa, Texto } from './Placa'
import { Prensa } from './Prensa'
import { useCarro } from './useCarro'

export type PropsTrilhoDeEtapas = {
  etapas: readonly Etapa[]
  /** `id` da etapa em que a pessoa está. */
  atual: string
  /** Sem este aviso nenhuma etapa é clicável. */
  aoIr?: (id: string) => void
  /** Sem `aoConcluir` o trilho vem sem a prensa. */
  aoConcluir?: () => void
  podeConcluir?: boolean
  concluida?: boolean
  /** Por que não conclui. Sem ele, a frase lista as etapas que não estão completas. */
  motivo?: string
  rotulo?: string
}

export function TrilhoDeEtapas({ etapas, atual, aoIr, aoConcluir, podeConcluir = false, concluida = false, motivo, rotulo = 'Etapas da criação' }: PropsTrilhoDeEtapas) {
  const pista = useRef<HTMLDivElement>(null)
  const id = useId()
  const indice = etapas.findIndex(e => e.id === atual)
  useCarro(pista, indice)
  const aqui = etapas[indice]

  return <div className="dv-trilho-etapas" data-compacta={etapas.length > 2 || undefined}>
    <nav className="dv-trilho-via" aria-label={rotulo}>
      <div ref={pista} className="dv-trilho-pista" style={{ '--i': indice, '--n': etapas.length } as CSSProperties}>
        <ol>{etapas.map((e, i) => <Placa key={e.id} etapa={e} numero={e.numero ?? i + 1} atual={i === indice} aoIr={aoIr} />)}</ol>
        <span className="dv-trilho-base" aria-hidden><Moldura desenho={BASE} /></span>
        <span className="dv-trilho-barra" aria-hidden><Moldura desenho={BARRA} /></span>
        {Array.from({ length: etapas.length + 1 }, (_, i) =>
          <span key={i} className="dv-trilho-poste" style={{ left: `${i / etapas.length * 100}%` }} aria-hidden>
            <Moldura desenho={POSTE} /><ParafusoForte tipo="fenda" giro={i % 2 ? 35 : -40} tamanho={13} />
          </span>)}
        {indice >= 0 && <span className="dv-trilho-carro" aria-hidden>
          <Moldura desenho={CARRO} />
          <ParafusoForte tipo="fenda" giro={-40} tamanho={13} />
          <ParafusoForte tipo="fenda" giro={35} tamanho={13} />
          <span className="dv-trilho-janela">
            <Moldura desenho={JANELA} />
            <span className="dv-trilho-fita">{etapas.map((e, i) => <span key={e.id}><Texto etapa={e} numero={e.numero ?? i + 1} /></span>)}</span>
          </span>
          {['esquerda', 'direita'].map(lado => <span key={lado} className="dv-trilho-garra" data-lado={lado}>
            <Moldura desenho={GARRA} /><ParafusoForte tipo="fenda" giro={lado === 'direita' ? 35 : -40} tamanho={13} />
          </span>)}
        </span>}
      </div>
    </nav>
    {/* Em tela estreita as placas levam só número e pino; a etapa atual aparece inteira aqui. */}
    {aqui && <p className="dv-trilho-visor" aria-hidden>
      <Moldura desenho={VISOR} />
      <b>{aqui.numero ?? indice + 1}</b><span>{aqui.nome}</span>
      {aqui.situacao === 'falta' && <span className="dv-trilho-falta"><b>falta {aqui.faltam ?? 1}</b></span>}
    </p>}
    {aoConcluir && <Prensa podeConcluir={podeConcluir} concluida={concluida} aoConcluir={aoConcluir}
      motivo={motivo ?? motivoTravado(etapas)} idDoMotivo={`trilho-motivo-${id}`} />}
  </div>
}
