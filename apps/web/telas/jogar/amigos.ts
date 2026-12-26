import type { PessoaNaCaixa } from '@rpg/ui/src/dossie'
import type { RolagemDoMestre, RolagemRecebida } from '../../rede/rolagens'

/** Os dados caem em perto de dois segundos e ficam mais dez. */
export const QUEDA = 2_000, NA_CAIXA = QUEDA + 10_000
/** Num aparelho lento, ou com a caixa fora da tela, os dados demoram a parar. O total não espera mais do que isto. */
export const PACIENCIA = 4_000
/** Quanto fica o aviso de que o mestre rolou em segredo. */
export const SUSPENSE = 10_000

/** A rolagem de uma pessoa na caixa. `fase` é a do dado sozinho, numa rerrolagem, e a de todos. */
export type NaCaixa = { rolagem: RolagemRecebida & { grupo?: number }; desde: number; fase: 'so' | 'todos'; parou: boolean }

/** Uma pessoa tem uma rolagem na caixa: a nova tira a anterior. A mesma rolagem de novo só muda o que conta. */
export function chegou(antes: readonly NaCaixa[], rolagem: NaCaixa['rolagem'], agora: number): NaCaixa[] {
  const i = antes.findIndex(a => a.rolagem.characterId === rolagem.characterId), atual = antes[i]
  const nova: NaCaixa = atual?.rolagem.id === rolagem.id ? { ...atual, rolagem } : {
    rolagem, desde: agora - rolagem.age, fase: rolagem.only === null || rolagem.age >= QUEDA ? 'todos' : 'so', parou: rolagem.age >= QUEDA,
  }
  return atual ? antes.with(i, nova) : [...antes, nova]
}

const DO_MESTRE = 'mestre:', REVELADA = ':revelada'
/** Cada grupo do mestre ocupa um lugar, como se fosse uma pessoa. A rolagem nova dele tira todos os grupos da anterior. */
export function chegouDoMestre(antes: readonly NaCaixa[], rolagem: RolagemDoMestre, agora: number): NaCaixa[] {
  const { groups, revealed, ...r } = rolagem, doMestre = (a: NaCaixa) => a.rolagem.characterId.startsWith(DO_MESTRE)
  // A revelada joga de novo, mesmo para quem já tinha visto a secreta: por isso o id muda.
  const id = r.id + (revealed ? REVELADA : ''), atual = antes.find(doMestre), revelou = revealed && atual?.rolagem.id === r.id
  const repetida = atual?.rolagem.id === id || atual?.rolagem.id === r.id + REVELADA, velha = !!atual && !revelou && agora - r.age < atual.desde
  if (r.age >= NA_CAIXA || repetida || velha) return [...antes]
  // Quem continua fica no mesmo índice: é ele que dá o lugar na caixa.
  const ficam = antes.filter(a => !doMestre(a) || Number(a.rolagem.characterId.slice(DO_MESTRE.length)) < groups.length)
  return groups.reduce<NaCaixa[]>((l, g, i) => chegou(l, {
    ...r, ...g, id, characterId: DO_MESTRE + i, name: 'Mestre', grupo: groups.length > 1 ? i + 1 : undefined, only: null,
  }, agora), ficam)
}
/** Até quando fica o aviso do suspense. Um reenvio antigo não encurta o prazo nem traz o aviso de volta. */
export const suspenseAte = (antes: number, age: number, agora: number) => age < SUSPENSE ? Math.max(antes, agora - age + SUSPENSE) : antes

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
    id: r.characterId, vez: vezDe(a), conjunto: r.set, cor: r.color, nome: r.name, teste: r.test, grupo: r.grupo, parado: a.parou, oculta: r.hidden,
    dados: a.fase === 'so' ? [{ ...dados[r.only!], mantido: true }] : dados, total: a.parou ? r.total : null,
  }
}
