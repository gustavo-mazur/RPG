'use client'
import { createContext, useContext } from 'react'
import type { Mudar } from '../essencia/useMudar'

type Contexto = {
  /** Grava na hora e recusa o que passa do limite da ficha. Responde se a mudança foi aceita. */
  mudar: Mudar
  /** Leva a outra etapa, de 1 a 7. */
  irPara: (etapa: number) => void
  /** Abre o popup com tudo o que falta. */
  verPendencias: () => void
  /** Na ficha reaberta: pergunta e volta ao que ela era em jogo. */
  cancelarReabertura: () => void
  /** Onde o aviso da etapa aparece, ao lado do título. Nulo enquanto a ficha tem algo mais urgente a dizer. */
  lugarDoAviso: HTMLElement | null
}
export const ContextoDaCriacao = createContext<Contexto | null>(null)

/** O que as etapas dividem. Avisos e perguntas da ficha continuam em `useTelaDaFicha`. */
export function useCriacao() {
  const contexto = useContext(ContextoDaCriacao)
  if (!contexto) throw new Error('useCriacao fora da criação.')
  return contexto
}
