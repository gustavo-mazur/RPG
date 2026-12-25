'use client'
import type { MouseEvent } from 'react'
import { AcaoTopo, BarraTopo, IconeCombate, RiscoTopo, type AbaTopo } from '@rpg/ui/src/dossie'
import { encerrar, useConta } from '../../app/_rotas/conta'
import { endereco } from '../../app/_rotas/enderecos'
import { useIr } from '../../app/_rotas/Ir'
import { Instalar } from './Instalar'
import type { Acao } from './useAcao'

const AREAS = {
  personagens: { nome: 'Personagens', icone: 'personagem' },
  campanhas: { nome: 'Campanhas', icone: <IconeCombate nome="pasta" tamanho={20} /> },
} as const satisfies Record<string, Omit<AbaTopo, 'id' | 'href'>>
export type Area = keyof typeof AREAS

const ABAS: AbaTopo[] = (Object.keys(AREAS) as Area[]).map(id => ({ id, ...AREAS[id], href: endereco({ tela: id }) }))

/** Abrir em outra aba ou janela continua com o navegador. */
const comum = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

/** Barra do topo: marca, as duas áreas, quem está na conta, Instalar e Sair. */
export function Barra({ area, saida }: { area: Area; saida: Acao }) {
  const conta = useConta()
  const ir = useIr()
  return <BarraTopo rotulo="Áreas" abas={ABAS} ativa={area}
    aoMudar={(id, evento) => { if (comum(evento)) { evento.preventDefault(); if (location.pathname !== endereco({ tela: id as Area })) ir({ tela: id as Area }) } }}
    esquerda={<span className="conta-marca">A Convergência</span>}
    direita={<>
      <span className="conta-nome" title={conta.name}>{conta.name}</span>
      <RiscoTopo />
      <Instalar />
      <AcaoTopo nome={saida.ocupado || 'Sair'} disabled={!!saida.ocupado} onClick={() => saida.fazer('Saindo…', encerrar)} />
    </>} />
}
