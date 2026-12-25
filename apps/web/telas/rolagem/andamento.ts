import { currentRoll, emptyCast, rerollAttribute, rerollSkill, resetRoll, rollStart, type CastForm, type RollPreparation, type RollState, type RollTest } from '@rpg/rules'

/** Dados físicos sendo digitados. `so` é o único que muda, numa rerrolagem. */
export type Digitando = { valores: (number | null)[]; so: number | null }
/**
 * O que a sessão da ficha guarda de cada teste. Fechar o painel não apaga nada: ao reabrir, os dados
 * já jogados e ainda sem confirmação estão no mesmo lugar.
 */
export type Andamento = {
  /** Só tem valores completos: os que estão sendo digitados ficam em `digitando`. */
  rolagem: RollState
  /** Cartas, Despertar e interrupção, quando é uma conjuração. */
  conjuracao: CastForm
  digitando: Digitando | null
  /** Cresce a cada jogada. É o que faz os dados 3D caírem de novo. */
  vez: number
}

export const andamentoAtual = (teste: RollTest, guardado: unknown): Andamento => {
  const a = guardado as Andamento | undefined
  return a ? { ...a, rolagem: currentRoll(teste, a.rolagem) } : { rolagem: rollStart(teste.id, teste.initial), conjuracao: emptyCast, digitando: null, vez: 0 }
}

type Rolagem = Pick<RollPreparation, 'plan' | 'shape' | 'values'>
const doAtributo = ({ plan }: Rolagem, i: number) => plan.dice[i].source === 'Atributo'

/** Uma jogada inteira, sorteada ou digitada. O que estava na mesa sai. */
export const jogar = (a: Andamento, r: Rolagem, valores: number[], fisicos: boolean): Andamento =>
  ({ ...a, digitando: null, vez: a.vez + 1, rolagem: resetRoll(a.rolagem, r.shape, { values: valores, physical: fisicos }) })
/** Troca um dado só, pelo custo da regra: Sobrecarga no de atributo (p. 7), nada no de perícia (Q64). */
export const trocarDado = (a: Andamento, r: Rolagem, i: number, valor: number): Andamento =>
  ({ ...a, digitando: null, vez: a.vez + 1, rolagem: doAtributo(r, i) ? rerollAttribute(a.rolagem, valor) : rerollSkill(a.rolagem, i, valor) })
/** Tira os dados da mesa, com ou sem mudança nas opções. */
export const recomecar = (a: Andamento, r: Rolagem, mudanca: Partial<RollState> = {}): Andamento =>
  ({ ...a, digitando: null, rolagem: resetRoll(a.rolagem, r.shape, { physical: false, ...mudanca }) })
export const digitar = (a: Andamento, r: Rolagem, so: number | null = null): Andamento =>
  ({ ...a, digitando: { so, valores: r.plan.dice.map((_, i) => so === null || i === so ? null : r.values[i]) } })

/** Os valores digitados, se todos existem nos dados. */
export function prontos(valores: readonly (number | null)[], faces: readonly number[]): number[] | null {
  return valores.length === faces.length && valores.every((v, i) => v !== null && Number.isInteger(v) && v >= 1 && v <= faces[i]) ? valores as number[] : null
}
/** Aplica os dados digitados: a jogada inteira ou só o que foi rerrolado. */
export function porNaMesa(a: Andamento, r: Rolagem): Andamento {
  const valores = a.digitando && prontos(a.digitando.valores, r.plan.dice.map(d => d.faces))
  if (!valores) return a
  const { so } = a.digitando!
  return so === null ? jogar(a, r, valores, true) : trocarDado(a, r, so, valores[so])
}
