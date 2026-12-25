'use client'
import type { MouseEvent } from 'react'
import { AcaoTopo, BarraTopo, EtiquetaDePendencias, IconeCombate, Salvamento } from '@rpg/ui/src/dossie'
import { endereco } from '../../app/_rotas/enderecos'
import type { Situacao } from '../../ficha/sessao'
import { comum, SALVAMENTO } from '../ficha/BarraDaFicha'

type Props = {
  /** Sem a ficha aberta, a barra só tem a volta. */
  aberta?: { situacao: Situacao; pendencias: number; aoVerPendencias: () => void }
  aoSair: () => void
}

/** Barra do topo da criação: a volta, o salvamento e o que falta nas etapas já vistas. */
export function BarraDaCriacao({ aberta: a, aoSair }: Props) {
  return <BarraTopo abas={[]} ativa=""
    esquerda={<>
      <AcaoTopo nome="Personagens" icone={<IconeCombate nome="pasta" tamanho={19} />} href={endereco({ tela: 'personagens' })}
        onClick={(e: MouseEvent) => { if (comum(e)) { e.preventDefault(); aoSair() } }} />
      {a && <><Salvamento situacao={SALVAMENTO[a.situacao]} /><EtiquetaDePendencias total={a.pendencias} onClick={a.aoVerPendencias} /></>}
    </>}
    direita={<span className="conta-marca">Criação de personagem</span>} />
}
