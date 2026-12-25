import { pendingRoll } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { testeDoPedido, type Andamento, type PedidoDeRolagem } from '../rolagem'

/** Há dados deste teste na mesa, sem confirmar, ou um dano por rolar. A peça fica escura e reabre o painel. */
export function temDados(espera: Record<string, unknown>, s: Sheet, pedido: PedidoDeRolagem) {
  const teste = testeDoPedido(s, pedido)
  return !!teste && naMesa(espera, teste.chave)
}
export function naMesa(espera: Record<string, unknown>, chave: string) {
  const a = espera[chave] as Andamento | undefined
  return !!a && (pendingRoll(a.rolagem) || !!a.digitando) || !!espera['dano:' + chave]
}
