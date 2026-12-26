import { currentRoll, emptyCast, prepareRoll, rerollAttribute, rerollSkill, resetRoll, rollStart, type CastForm, type RollPreparation, type RollState, type RollTest } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'

/** Dados físicos sendo digitados. `so` é o único que muda, numa rerrolagem. */
export type Digitando = { valores: (number | null)[]; so: number | null }
export type DadoNaMesa = { faces: number; valor: number; mantido: boolean }
/**
 * Os dados na mesa são os que caíram em conjunto: o id com que os outros os viram e a última conta que receberam.
 * Fica junto dos valores para valer também depois de fechar e reabrir o painel.
 */
export type QuedaConjunta = { id: string; mesa: string }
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
  /** Some na próxima jogada, na rerrolagem e ao descartar. */
  conjunta?: QuedaConjunta
}

export const andamentoAtual = (teste: RollTest, guardado: unknown): Andamento => {
  const a = guardado as Andamento | undefined
  return a ? { ...a, rolagem: currentRoll(teste, a.rolagem) } : { rolagem: rollStart(teste.id, teste.initial), conjuracao: emptyCast, digitando: null, vez: 0 }
}

type Rolagem = Pick<RollPreparation, 'plan' | 'shape' | 'values'>
const doAtributo = ({ plan }: Rolagem, i: number) => plan.dice[i].source === 'Atributo'

/** Uma jogada inteira, sorteada ou digitada. O que estava na mesa sai. */
export const jogar = (a: Andamento, r: Rolagem, valores: number[], fisicos: boolean): Andamento =>
  ({ ...a, digitando: null, conjunta: undefined, vez: a.vez + 1, rolagem: resetRoll(a.rolagem, r.shape, { values: valores, physical: fisicos }) })
/** Troca um dado só, pelo custo da regra: Sobrecarga no de atributo (p. 7), nada no de perícia (Q64). */
export const trocarDado = (a: Andamento, r: Rolagem, i: number, valor: number): Andamento =>
  ({ ...a, digitando: null, conjunta: undefined, vez: a.vez + 1, rolagem: doAtributo(r, i) ? rerollAttribute(a.rolagem, valor) : rerollSkill(a.rolagem, i, valor) })
/** Tira os dados da mesa, com ou sem mudança nas opções. */
export const recomecar = (a: Andamento, r: Rolagem, mudanca: Partial<RollState> = {}): Andamento =>
  ({ ...a, digitando: null, conjunta: undefined, rolagem: resetRoll(a.rolagem, r.shape, { physical: false, ...mudanca }) })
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

export const dadosNaMesa = (r: Pick<RollPreparation, 'plan' | 'values' | 'selected'>): DadoNaMesa[] =>
  r.values.map((valor, i) => ({ faces: r.plan.dice[i].faces, valor, mantido: r.selected.includes(i) }))
/** Os dados e o total como vão pela rede. Serve também para saber se algo mudou. */
export const mesaDe = (dados: readonly DadoNaMesa[], total: number | null) => JSON.stringify([dados.map(d => ({ faces: d.faces, value: d.valor, kept: d.mantido })), total])
export const lerMesa = (mesa: string) => JSON.parse(mesa) as [dice: { faces: number; value: number; kept: boolean }[], total: number | null]

/** A jogada de quem fica pronto: a regra conta os valores, e nada muda na mesa até todos caírem. */
export function jogadaPreparada(s: Sheet, teste: RollTest, a: Andamento, r: Rolagem, valores: number[], fisicos: boolean) {
  const andamento = jogar(a, r, valores, fisicos), rolada = prepareRoll(s, teste, andamento.rolagem)
  return { andamento, dados: dadosNaMesa(rolada), total: rolada.total }
}
/**
 * Os dados caíram. Volta o teste como foi preparado: abri-lo por uma habilidade, no meio da espera, marca outra opção.
 * Só o alvo é o de agora, porque o mestre pode dizê-lo depois.
 */
export const cair = (a: Andamento, preparado: Andamento, conjunta: QuedaConjunta): Andamento =>
  ({ ...preparado, vez: a.vez + 1, conjunta, rolagem: { ...preparado.rolagem, target: a.rolagem.target } })

/** O que o painel lembra do que já mandou aos outros. */
export type Queda = { rolando: boolean; id: string; so: number | null; enviada: string; /** A última em conjunto que ele assumiu. */ conjunta: string }
export const SEM_QUEDA: Queda = { rolando: false, id: '', so: null, enviada: '', conjunta: '' }
/** Cada vez que os dados saem da mão é uma rolagem nova. A que caiu em conjunto já chegou aos outros, e continua com o id dela. */
export function seguirQueda(q: Queda, { rolando, so, conjunta }: { rolando: boolean; so: number | null; conjunta?: QuedaConjunta }, novoId: () => string): Queda {
  if (rolando) return q.rolando ? q : { ...q, rolando, id: novoId(), so }
  return conjunta && conjunta.id !== q.conjunta ? { rolando, id: conjunta.id, so: null, enviada: conjunta.id + conjunta.mesa, conjunta: conjunta.id } : { ...q, rolando }
}
