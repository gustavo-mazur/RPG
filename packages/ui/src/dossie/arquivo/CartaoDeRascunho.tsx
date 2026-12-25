'use client'

import { useRef, useState } from 'react'
import { Botao } from '../botoes/Botao'
import { Moldura } from '../moldura/Moldura'
import { Confirmacao } from './Confirmacao'
import { RASCUNHO } from './formas'
import { useTriturador } from './useTriturador'

export type RascunhoDoArquivo = { id: string; nome: string; /** Etapa em que parou, a partir de 1. */ etapa: number; campanha?: string }

/** Ficha de rascunho: nome, furos das etapas e Continuar. */
export function CartaoDeRascunho({ nome, etapa, campanha, etapas, desligado, triturando, aoContinuar, aoDuplicar, aoExcluir, aoTriturado }:
  Omit<RascunhoDoArquivo, 'id'> & {
    /** Nomes das etapas da criação, na ordem. */
    etapas: readonly string[]
    desligado?: boolean
    triturando?: boolean
    aoContinuar: () => void
    aoDuplicar: () => void
    aoExcluir: () => void
    aoTriturado?: () => void
  }) {
  const raiz = useRef<HTMLElement>(null)
  const [confirmando, setConfirmando] = useState(false)
  const escrito = nome.trim() || 'Novo personagem'
  const passo = `Etapa ${etapa} de ${etapas.length}: ${etapas[etapa - 1] ?? ''}`

  useTriturador(raiz, '.dv-arquivo-papel', triturando, aoTriturado)

  const cancelar = () => {
    setConfirmando(false)
    requestAnimationFrame(() => raiz.current?.querySelector<HTMLButtonElement>('[data-acao=Excluir]')?.focus())
  }
  return <article ref={raiz} tabIndex={-1} className="dv-arquivo-rascunho" aria-label={`Rascunho: ${escrito}`}
    inert={triturando && !!aoTriturado} data-triturando={triturando || undefined}>
    {/* O cartão inteiro continua o rascunho; no teclado e no leitor de tela, quem faz isso é o botão. */}
    <div className="dv-arquivo-papel" data-toca={!confirmando && !desligado || undefined}
      onClick={e => { if (!confirmando && !desligado && !(e.target as Element).closest('button')) aoContinuar() }}>
      <Moldura desenho={RASCUNHO} />
      <header>
        <h3>Rascunho</h3>
        {!confirmando && <span className="dv-arquivo-miudas">
          <button type="button" className="dv-nativo" aria-label={`Duplicar ${escrito}`} disabled={desligado} onClick={aoDuplicar}>Duplicar</button>
          <button type="button" className="dv-nativo" data-acao="Excluir" aria-label={`Excluir ${escrito}`} disabled={desligado} onClick={() => setConfirmando(true)}>Excluir</button>
        </span>}
      </header>
      {confirmando
        ? <Confirmacao quem={escrito} campanha={campanha} desligada={desligado} aoCancelar={cancelar}
          aoConfirmar={() => { setConfirmando(false); raiz.current?.focus(); aoExcluir() }} />
        : <div className="dv-arquivo-passo">
          <p className="dv-arquivo-rnome" title={escrito}>{escrito}</p>
          <p className="dv-arquivo-etapa">{passo}</p>
          {campanha && <p className="dv-arquivo-etapa" title={campanha}>{campanha}</p>}
          <span className="dv-arquivo-pontos" aria-hidden>{etapas.map((e, i) => <i key={e} data-feito={i < etapa || undefined} />)}</span>
          <Botao tipo="pequeno" className="dv-arquivo-abrir" disabled={desligado} aria-label={`Continuar ${escrito}`} onClick={aoContinuar}>Continuar</Botao>
        </div>}
    </div>
  </article>
}
