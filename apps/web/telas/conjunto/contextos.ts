'use client'
import { createContext, useContext } from 'react'
import type { PessoaNaCaixa } from '@rpg/ui/src/dossie'

export type CaixaDaJogar = { pessoas: PessoaNaCaixa[]; aoParar: (id: string, vez: string | number) => void; suspense: boolean }
export const ContextoDaJogar = createContext<CaixaDaJogar>({ pessoas: [], aoParar() {}, suspense: false })
/** Os dados de quem joga junto e os do mestre, que continuam chegando com outra aba aberta. */
export const useCaixaDaJogar = () => useContext(ContextoDaJogar)
