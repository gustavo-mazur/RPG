'use client'

import { useEffect, useRef } from 'react'
import { Botao } from '../botoes/Botao'
import { Cartucho } from '../cartuchos'
import { Moldura } from '../moldura/Moldura'
import { PLACA } from './formas'
import type { PecaDaBancada } from './tipos'

/** Bandeja de cartuchos que abre por cima dos cursores. */
export function Escolha({ titulo, tipo, pecas, atual, aoEscolher, aoFechar }: {
  titulo: string
  tipo: 'forma' | 'efeito'
  pecas: readonly PecaDaBancada[]
  atual: string | null
  aoEscolher: (id: string | null) => void
  aoFechar: () => void
}) {
  const raiz = useRef<HTMLDivElement>(null)
  useEffect(() => { raiz.current?.querySelector<HTMLButtonElement>('[aria-pressed=true], li button')?.focus() }, [titulo])
  return <div ref={raiz} className="dv-bancada-escolha" role="dialog" aria-label={titulo} onKeyDown={e => { if (e.key === 'Escape') aoFechar() }}>
    <Moldura desenho={PLACA} />
    <header>
      <h4>{titulo}</h4>
      {atual && <Botao tipo="pequeno" onClick={() => aoEscolher(null)}>Tirar</Botao>}
      <Botao tipo="pequeno" onClick={aoFechar}>Fechar</Botao>
    </header>
    <ul>
      {pecas.map(p => <li key={p.id}><Cartucho tipo={tipo} nome={p.nome} icone={p.icone} compacta escolhido={p.id === atual} aoEscolher={() => aoEscolher(p.id)} /></li>)}
    </ul>
    {!pecas.length && <p>Nenhum cartucho conhecido para este encaixe.</p>}
  </div>
}
