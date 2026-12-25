'use client'

import { useEffect, useRef, useState } from 'react'
import { Botao } from '../botoes/Botao'
import { Moldura } from '../moldura/Moldura'
import { ParafusoForte } from '../pecas/ParafusoForte'
import { Rolete } from '../pecas/Rolete'
import { Simbolo, Trava } from './Ferragens'
import { PAINEL } from './formas'
import { LinkDeLeitura, type Copia } from './LinkDeLeitura'
import { enderecoValido, type Endereco, type LinkAtivo } from './logica'
import { Quadro } from './Quadro'

export type PropsChaves = {
  /** Os links ativos, do mais novo para o mais antigo. */
  links: readonly LinkAtivo[]
  /** Só existe para o link criado nesta sessão. A peça nunca monta endereço. */
  endereco?: Endereco
  aoCriar: () => void
  /** Rejeitar significa que a cópia falhou. */
  aoCopiar: (url: string) => Promise<unknown>
  /** Já confirmado. A chave é cortada quando o link sai de `links`. */
  aoRevogar: (id: string) => void
  criando?: boolean
  revogando?: readonly string[]
  /** Motivo para não criar outro. A tela decide o limite. */
  limite?: string
  /** Falha ao criar, revogar ou carregar. */
  erro?: string
  /** Quanto a etiqueta fica virada depois de copiar, em ms. */
  voltaEm?: number
}

/** Chaves de leitura, folha 39. Precisa de chaves.css. */
export function ChavesDeLeitura({ links, endereco, aoCriar, aoCopiar, aoRevogar, criando, revogando, limite, erro, voltaEm = 2400 }: PropsChaves) {
  const atual = enderecoValido(links, endereco)
  const [copia, setCopia] = useState<{ id: string; como: Copia }>()
  const como = copia && copia.id === atual?.id ? copia.como : undefined
  const raiz = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (copia?.como !== 'copiado') return
    const t = setTimeout(() => setCopia(undefined), voltaEm)
    return () => clearTimeout(t)
  }, [copia, voltaEm])

  const copiar = async (campo: HTMLInputElement) => {
    if (!atual) return
    try { await aoCopiar(atual.url); setCopia({ id: atual.id, como: 'copiado' }) } catch {
      campo.focus({ preventScroll: true }); campo.select()
      setCopia({ id: atual.id, como: 'falhou' })
    }
  }
  const revogar = (id: string) => {
    // A chave vai sumir: o foco fica no painel, sem rolar a página.
    raiz.current?.querySelector<HTMLElement>('.dv-chaves-ativos')?.focus({ preventScroll: true })
    aoRevogar(id)
  }

  return <div ref={raiz} className="dv-chaves">
    <section className="dv-chaves-painel dv-chaves-ativos" tabIndex={-1} aria-label={`Links ativos: ${links.length}`}>
      <Moldura desenho={PAINEL} />
      <Trava lado="e" /><Trava lado="d" />
      <ParafusoForte tipo="liso" tamanho={15} className="dv-chaves-canto" />
      <ParafusoForte tipo="liso" tamanho={15} className="dv-chaves-canto" />
      <header>
        <Simbolo nome="chave" tamanho={74} />
        <h2>Links ativos <Rolete valor={links.length} /></h2>
        <Botao className="dv-chaves-criar" disabled={criando || !!limite} aria-busy={criando || undefined} onClick={aoCriar}>
          {criando ? 'Criando…' : '+ Criar link'}
        </Botao>
      </header>
      <Quadro links={links} copiada={como === 'copiado' ? atual?.id : undefined} revogando={revogando} aoRevogar={revogar} />
      <p className="dv-chaves-nota" role="status">{erro ?? limite ?? (links.length ? '' : <span className="dv-oculto">Nenhum link ativo.</span>)}</p>
    </section>
    <LinkDeLeitura endereco={atual} quantos={links.length} copia={como} aoCopiar={copiar} />
  </div>
}
