'use client'
import type { ReactNode } from 'react'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { Mesa, type PropsMesa } from '../moldura'
import { Conflito } from './Conflito'
import { useTelaDaFicha } from './contexto'

type Props = PropsMesa & {
  /** O conteúdo não depende da ficha e continua em uso durante o conflito, como as anotações. */
  livre?: boolean
  children: ReactNode
}

/** A mesa de cada aba: título, nome do personagem e avisos. Com duas versões da ficha, a escolha toma o lugar do conteúdo. */
export function MesaDaFicha({ livre = false, resumo = [], aviso, children, ...mesa }: Props) {
  const { estado } = useFichaAberta()
  const daFicha = useTelaDaFicha().aviso
  const conflito = estado.situacao === 'conflito'
  return <Mesa {...mesa} resumo={[estado.ficha?.name.trim() || 'Sem nome', ...resumo]}
    aviso={daFicha ?? aviso ?? (conflito && livre ? { texto: 'A ficha mudou em outro aparelho. Escolha a versão em outra aba.' } : null)}>
    {conflito && !livre ? <Conflito /> : children}
  </Mesa>
}
