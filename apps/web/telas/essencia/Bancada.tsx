'use client'
import { useEffect, useRef } from 'react'
import { Botao } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { Folha } from '../moldura'

/** O que a bancada abre: uma manifestação nova ou uma da ficha. */
export type Montagem = { tipo: 'criar' } | { tipo: 'editar'; id: string }

/**
 * **Provisória: o encaixe da bancada.** Ela ocupa a área útil inteira da aba, no lugar das outras peças.
 * Quem montar a de verdade troca só este componente: `montagem` diz se é nova ou qual editar, e `aoFechar` volta para a aba.
 * Nada foi criado na ficha quando ela abre em `criar`. Para ler e gravar: `useFichaAberta()` e `useMudar()`, com
 * `criarManifestacao`, `mudarManifestacao`, `excluirManifestacao` e `bancada` de `traducao/essencia.ts`.
 */
export function Bancada({ montagem, aoFechar }: { montagem: Montagem; aoFechar: () => void }) {
  const { estado } = useFichaAberta()
  const inicio = useRef<HTMLDivElement>(null)
  useEffect(() => { inicio.current?.focus({ preventScroll: true }) }, [])
  const nome = montagem.tipo === 'editar' && estado.ficha?.manifestations.find(t => t.id === montagem.id)?.name.trim()
  return <div ref={inicio} tabIndex={-1} role="region" aria-label="Bancada" className="conta-estado essencia-bancada">
    <Folha titulo={montagem.tipo === 'criar' ? 'Nova manifestação' : nome || 'Sem nome'}>
      <p>A bancada ainda está em montagem.</p>
      <div className="conta-folha-acoes"><Botao onClick={aoFechar}>Voltar</Botao></div>
    </Folha>
  </div>
}
