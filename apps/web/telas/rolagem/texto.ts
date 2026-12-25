import type { RollPreparation } from '@rpg/rules'
import { comSinal } from '../../traducao/texto'

export const separado = (n: number) => (n < 0 ? ' − ' : ' + ') + Math.abs(n)
/** Os dados que contam e o ajuste, como "12 + 5 − 2". */
export const conta = (r: RollPreparation) => r.selected.map(i => r.values[i]).join(' + ') + (r.plan.bonus ? separado(r.plan.bonus) : '')

/** Quais dados ficam, antes de rolar. */
export function oQueMantem(r: RollPreparation, atributo: string) {
  const obrigados = r.plan.mandatory.length, mais = r.plan.keep - obrigados
  const dados = r.plan.dice.length === 1 ? 'Só o d20' : 'Mantém o d20' + (obrigados > 1 ? ', o de ' + atributo : '') + (mais ? ' e mais ' + mais : '')
  return dados + (r.plan.bonus ? '. Ajuste ' + comSinal(r.plan.bonus) : '')
}
export const faltaEscolher = (r: RollPreparation) => {
  const n = r.plan.keep - r.selected.length
  return n > 0 ? 'Escolha mais ' + n + (n === 1 ? ' dado' : ' dados') : ''
}
export const fraseDosDados = (r: RollPreparation) => {
  const lista = (conta: boolean) => r.plan.dice.flatMap((d, i) => r.selected.includes(i) === conta ? [`${r.values[i]} no d${d.faces}`] : []).join(', ')
  return ['Contam ' + lista(true), lista(false) && 'fora ' + lista(false)].filter(Boolean).join('; ')
}
