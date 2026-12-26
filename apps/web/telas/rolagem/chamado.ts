'use client'
import { createContext, useContext } from 'react'
import type { RolagemEmConjunto, RolagemEnviada } from '../../rede/rolagens'
import type { PedidoDeRolagem } from './pedido'

/** O teste que a pessoa preparou, com os dados já sorteados e sem mostrar a ninguém, nem a ela. */
export type Preparado = {
  /** Onde o teste espera, na sessão da ficha. */
  chave: string
  /** Para voltar ao mesmo painel depois. */
  pedido: PedidoDeRolagem
  rolagem: RolagemEnviada
  /** Põe os dados na mesa do painel, parados. Chamada uma vez, quando todos caem. */
  aoCair: () => void
}
export type Chamado = {
  /** Só quando esta ficha foi chamada e os dados ainda não caíram. */
  conjunto: RolagemEmConjunto | null
  /** O teste aberto pelo chamado: só o painel dele troca "Rolar" por "Pronto". */
  pedido: PedidoDeRolagem | null
  pronto: boolean
  /** Um envio está no ar. */
  ocupado: boolean
  falha: string
  aprontar: (p: Preparado) => void
  voltar: () => void
}
export const SEM_CHAMADO: Chamado = { conjunto: null, pedido: null, pronto: false, ocupado: false, falha: '', aprontar() {}, voltar() {} }
export const ContextoDoChamado = createContext<Chamado>(SEM_CHAMADO)
/** A rolagem em conjunto desta ficha. */
export const useChamado = () => useContext(ContextoDoChamado)
