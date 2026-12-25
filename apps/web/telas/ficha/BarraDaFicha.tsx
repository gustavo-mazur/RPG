'use client'
import type { MouseEvent, ReactNode } from 'react'
import { AcaoTopo, BarraTopo, EtiquetaDePendencias, Icone, IconeCombate, RiscoTopo, Salvamento, type SituacaoSalvamento } from '@rpg/ui/src/dossie'
import { endereco, type Aba } from '../../app/_rotas/enderecos'
import type { Situacao } from '../../ficha/sessao'
import { ABAS_DO_TOPO } from './abas'

const SALVAMENTO: Record<Situacao, SituacaoSalvamento> = {
  abrindo: 'salvando', salvando: 'salvando', salva: 'salvo', aguardando: 'erro', conflito: 'erro', recusada: 'erro', 'nao-abriu': 'erro',
}
/** Abrir em outra aba ou janela continua com o navegador. */
const comum = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

type Props = {
  /** Sem a ficha aberta, a barra só tem a volta. */
  aberta?: {
    situacao: Situacao
    /** Vazia quando outra coisa ocupa o lugar da aba. */
    aba: Aba | ''
    pendencias: number
    ocupada: boolean
    compartilhando: boolean
    aoMudarDeAba: (aba: Aba) => void
    aoVerPendencias: () => void
    aoDesfazer: () => void
    aoVerHistorico: () => void
    aoCompartilhar: () => void
    /** **Lugar guardado para o botão "Dados"**, a rolagem livre. Ele entra aqui como `<AcaoTopo nome="Dados" destaque />`. */
    dados?: ReactNode
  }
  aoSair: () => void
}

/** Barra do topo da ficha: volta, salvamento e pendências; as seis abas; e as ações que valem em todas elas. */
export function BarraDaFicha({ aberta: a, aoSair }: Props) {
  return <BarraTopo rotulo="Abas da ficha" abas={a ? ABAS_DO_TOPO : []} ativa={a?.aba ?? ''} aoMudar={id => a?.aoMudarDeAba(id as Aba)}
    esquerda={<>
      <AcaoTopo nome="Personagens" icone={<IconeCombate nome="pasta" tamanho={19} />} href={endereco({ tela: 'personagens' })}
        onClick={(e: MouseEvent) => { if (comum(e)) { e.preventDefault(); aoSair() } }} />
      {a && <><Salvamento situacao={SALVAMENTO[a.situacao]} /><EtiquetaDePendencias total={a.pendencias} onClick={a.aoVerPendencias} /></>}
    </>}
    direita={a && <>
      <AcaoTopo nome="Desfazer" icone={<Icone nome="desfazer" tamanho={19} />} disabled={a.ocupada} onClick={a.aoDesfazer} />
      <AcaoTopo nome="Histórico" icone={<Icone nome="historico" tamanho={19} />} onClick={a.aoVerHistorico} />
      <AcaoTopo nome="Compartilhar" icone={<Icone nome="compartilhar" tamanho={19} />} aria-pressed={a.compartilhando} onClick={a.aoCompartilhar} />
      <RiscoTopo />
      <span className="ficha-lugar-dos-dados">{a.dados}</span>
    </>} />
}
