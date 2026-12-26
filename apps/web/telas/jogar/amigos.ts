import type { PessoaNaCaixa } from '@rpg/ui/src/dossie'
import type { RolagemRecebida } from '../../rede/rolagens'

/** Os dados caem em perto de dois segundos e ficam mais dez. */
export const QUEDA = 2_000, NA_CAIXA = QUEDA + 10_000
/** Num aparelho lento, ou com a caixa fora da tela, os dados demoram a parar. O total não espera mais do que isto. */
export const PACIENCIA = 4_000

/** A rolagem de uma pessoa na caixa. `fase` é a do dado sozinho, numa rerrolagem, e a de todos. */
export type NaCaixa = { rolagem: RolagemRecebida; desde: number; fase: 'so' | 'todos'; parou: boolean }

/** Uma pessoa tem uma rolagem na caixa: a nova tira a anterior. A mesma rolagem de novo só muda o que conta. */
export function chegou(antes: readonly NaCaixa[], rolagem: RolagemRecebida, agora: number): NaCaixa[] {
  const i = antes.findIndex(a => a.rolagem.characterId === rolagem.characterId), atual = antes[i]
  const nova: NaCaixa = atual?.rolagem.id === rolagem.id ? { ...atual, rolagem } : {
    rolagem, desde: agora - rolagem.age, fase: rolagem.only === null || rolagem.age >= QUEDA ? 'todos' : 'so', parou: rolagem.age >= QUEDA,
  }
  return atual ? antes.with(i, nova) : [...antes, nova]
}
const atrasada = (a: NaCaixa, agora: number) => !a.parou && agora - a.desde >= PACIENCIA
/** Tira quem passou do prazo e mostra o total de quem demorou a parar. */
export const noPrazo = (lista: readonly NaCaixa[], agora: number): readonly NaCaixa[] =>
  lista.filter(a => agora - a.desde < NA_CAIXA).map(a => atrasada(a, agora) ? { ...a, fase: 'todos', parou: true } : a)
/** Quando `noPrazo` tem algo a fazer de novo. */
export const proximoPrazo = (lista: readonly NaCaixa[]) => Math.min(...lista.map(a => a.desde + (a.parou ? NA_CAIXA : PACIENCIA)))

const vezDe = ({ rolagem, fase }: NaCaixa) => rolagem.id + ':' + fase
/** Os dados de um grupo pararam. Depois do dado rerrolado, os outros voltam para junto dele. */
export function parou(lista: readonly NaCaixa[], ficha: string, vez: string | number): readonly NaCaixa[] {
  const i = lista.findIndex(a => a.rolagem.characterId === ficha && vezDe(a) === vez)
  // Avisar de novo não muda nada, nem redesenha.
  return i < 0 || lista[i].parou ? lista : lista.with(i, { ...lista[i], fase: 'todos', parou: true })
}

export function pessoa(a: NaCaixa): PessoaNaCaixa {
  const { rolagem: r } = a, dados = r.dice.map(d => ({ faces: d.faces as 20, valor: d.value, mantido: d.kept }))
  return {
    id: r.characterId, vez: vezDe(a), conjunto: r.set, cor: r.color, nome: r.name, teste: r.test, parado: a.parou,
    dados: a.fase === 'so' ? [{ ...dados[r.only!], mantido: true }] : dados, total: a.parou ? r.total : null,
  }
}
