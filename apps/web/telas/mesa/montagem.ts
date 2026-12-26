import type { DiceSet } from '@rpg/schemas'
import type { RolagemDoMestreEnviada } from '../../rede/rolagens'
import { formula, naMesa, NENHUM, quantosDados, type Escolha } from '../rolagem/livre'
import { sortearTodos } from '../rolagem/sorteio'

export const VEZES = ['1', '2', '3', '4', '5', '6'] as const
export const NOME_MAXIMO = 100
/** O que o mestre montou. Rolar não apaga nada: só "Limpar". */
export type Montagem = { escolha: Escolha; nome: string; repetir: number }
export const VAZIA: Montagem = { escolha: NENHUM, nome: '', repetir: 1 }

export const limpa = (m: Montagem) => !quantosDados(m.escolha) && !m.escolha.soma && !m.nome && m.repetir === 1
export const contaDaMontagem = (m: Montagem) => (formula(m.escolha) || 'Nenhum dado') + (m.repetir > 1 ? `, ${m.repetir} vezes` : '')

/** A rolagem já sorteada. Cada repetição é um grupo, com os dados e o total dele. */
export function prontaParaEnviar(m: Montagem, resto: Pick<RolagemDoMestreEnviada, 'id' | 'set' | 'hidden'>, sortear: (faces: readonly number[]) => number[] = f => sortearTodos(f)): RolagemDoMestreEnviada {
  const faces = naMesa(m.escolha)
  return { ...resto, test: m.nome.trim() || 'Rolagem livre', groups: Array.from({ length: m.repetir }, () => {
    const valores = sortear(faces)
    return { dice: faces.map((f, i) => ({ faces: f, value: valores[i], kept: true })), total: valores.reduce((a, b) => a + b, m.escolha.soma) }
  }) }
}

export type Presa = { montagem: Montagem; rolagem: RolagemDoMestreEnviada }
/**
 * Sem resposta, não se sabe se a rolagem chegou. Tentar de novo sem mudar nada manda a mesma, com o mesmo `id`, e a
 * API devolve a que já tem em vez de jogar outra.
 */
export const reenvio = (presa: Presa | null, m: Montagem, set: DiceSet, hidden: boolean) =>
  presa && presa.montagem === m && presa.rolagem.set === set && presa.rolagem.hidden === hidden ? presa.rolagem : null
