import type { ReactNode } from 'react'

export type OpcaoDeEscolha = {
  id: string
  nome: string
  frase?: string
  /** Desenho à esquerda. A cor é a do texto, a menos que o próprio desenho traga outra. */
  icone?: ReactNode
  /** Por que não dá para escolher agora, curto, como "falta 1". */
  indisponivel?: string
}

const simples = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Busca no nome e na frase, sem ligar para acento nem maiúscula. */
export function filtrar<T extends { nome: string; frase?: string }>(opcoes: readonly T[], consulta: string): T[] {
  const q = simples(consulta.trim())
  return opcoes.filter(o => simples(`${o.nome} ${o.frase ?? ''}`).includes(q))
}

/** Junta os ids que existem para `aria-describedby`. */
export const juntar = (...ids: (string | false | null | undefined)[]) => ids.filter(Boolean).join(' ') || undefined
