'use client'
import { createContext, useContext } from 'react'
import type { EnderecoDeLeitura } from '@rpg/ui/src/dossie'
import type { PropsAviso } from '../moldura'
import type { Perguntar } from './usePergunta'

type Contexto = {
  /** Popup de confirmação. Resolve com a resposta. */
  perguntar: Perguntar
  /** Uma frase ao lado do título, com "Fechar". Vazia, some. */
  avisar: (texto: string) => void
  /** O que a ficha tem a dizer: sem rede, recusa, edição aberta. Passa na frente do aviso da aba. */
  aviso: PropsAviso | null
  /** O endereço do link criado agora. Só existe enquanto a ficha está aberta. */
  link: EnderecoDeLeitura | undefined
  guardarLink: (link: EnderecoDeLeitura) => void
}
export const ContextoDaFicha = createContext<Contexto | null>(null)

/** O que as partes da ficha dividem. */
export function useTelaDaFicha() {
  const contexto = useContext(ContextoDaFicha)
  if (!contexto) throw new Error('useTelaDaFicha fora da ficha.')
  return contexto
}
