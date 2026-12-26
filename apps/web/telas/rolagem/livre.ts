import type { QuedaConjunta } from './andamento'
import { separado } from './texto'

export const FACES = [4, 6, 8, 10, 12, 20] as const
export type FacesDoDado = typeof FACES[number]
/**
 * Quantos dados cabem numa jogada livre. Medido em 25/12/2026 na física da bandeja, no computador e no celular: até 10,
 * o lance leva no pior caso cerca de 1 s para ser calculado e os dados encolhem até perto da metade, com o número
 * legível. Com 12, chega a 1,3 s; com 16, a 2,6 s, e os dados ficam com um quarto do tamanho.
 */
export const LIMITE = 10
export const SOMA_MAXIMA = 99

export type Escolha = { quantos: Record<FacesDoDado, number>; soma: number }
export const NENHUM: Escolha = { quantos: { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 0 }, soma: 0 }
export type RolagemFeita = { id: number; formula: string; dados: { faces: FacesDoDado; valor: number }[]; soma: number; total: number; conjunta?: QuedaConjunta }
/** O que a rolagem livre lembra enquanto a ficha está aberta. Nada disto vai para a ficha. */
export type Livre = { escolha: Escolha; feita: RolagemFeita | null; ultimas: RolagemFeita[]; vez: number }
export const LIVRE: Livre = { escolha: NENHUM, feita: null, ultimas: [], vez: 0 }
export const GUARDADAS = 3

/** Os dados na mesa, do maior para o menor. */
export const naMesa = ({ quantos }: Escolha): FacesDoDado[] => FACES.toReversed().flatMap(f => Array<FacesDoDado>(quantos[f]).fill(f))
export const quantosDados = (e: Escolha) => naMesa(e).length

/** Como "1d20 + 2d6 + 2". */
export function formula(e: Escolha) {
  const dados = FACES.toReversed().flatMap(f => e.quantos[f] ? [e.quantos[f] + 'd' + f] : []).join(' + ')
  return dados && dados + (e.soma ? separado(e.soma) : '')
}
/** Põe ou tira dados de um tipo, sem passar do limite. */
export function comDados(e: Escolha, faces: FacesDoDado, n: number): Escolha {
  const cabem = LIMITE - quantosDados(e) + e.quantos[faces]
  return { ...e, quantos: { ...e.quantos, [faces]: Math.max(0, Math.min(cabem, n)) } }
}
export function rolagemFeita(id: number, e: Escolha, valores: readonly number[]): RolagemFeita {
  return { id, formula: formula(e), dados: naMesa(e).map((faces, i) => ({ faces, valor: valores[i] })), soma: e.soma, total: valores.reduce((a, b) => a + b, e.soma) }
}
/** Põe os valores na mesa e nas últimas rolagens. */
export function comFeita(l: Livre, escolha: Escolha, valores: readonly number[], conjunta?: QuedaConjunta): Livre {
  const nova = { ...rolagemFeita(l.vez + 1, escolha, valores), conjunta }
  return { escolha, vez: nova.id, feita: nova, ultimas: [nova, ...l.ultimas].slice(0, GUARDADAS + 1) }
}
