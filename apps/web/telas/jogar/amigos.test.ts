import { expect, it } from 'vitest'
import type { RolagemRecebida } from '../../rede/rolagens'
import { chegou, noPrazo, parou, pessoa, proximoPrazo, type NaCaixa } from './amigos'

const rolagem = (m: Partial<RolagemRecebida> = {}): RolagemRecebida => ({
  id: 'ana:1', characterId: 'ana', name: 'Vento', color: 'azul', test: 'Luta', set: 'circuito', total: 21, only: null, hidden: false, age: 0,
  dice: [{ faces: 20, value: 17, kept: true }, { faces: 6, value: 4, kept: true }], ...m,
})

it('o total só aparece quando os dados param, e some depois de dez segundos', () => {
  let l: readonly NaCaixa[] = chegou([], rolagem(), 1000)
  expect(pessoa(l[0]).total).toBeNull()
  l = parou(l, 'ana', pessoa(l[0]).vez)
  expect(pessoa(l[0]).total).toBe(21)
  expect(parou(l, 'ana', pessoa(l[0]).vez)).toBe(l)
  expect(noPrazo(l, 12_900)).toHaveLength(1)
  expect(noPrazo(l, 13_000)).toHaveLength(0)
})
it('num aparelho lento o total aparece em quatro segundos, mesmo com os dados no ar', () => {
  const l = chegou([], rolagem({ only: 1 }), 0)
  expect(proximoPrazo(l)).toBe(4000)
  expect(pessoa(noPrazo(l, 3999)[0]).total).toBeNull()
  const depois = noPrazo(l, 4000)
  expect(pessoa(depois[0])).toMatchObject({ total: 21, parado: true })
  expect(proximoPrazo(depois)).toBe(12_000)
})
it('duas pessoas ficam juntas, e a rolagem nova de uma não tira a outra do lugar', () => {
  let l = chegou(chegou([], rolagem(), 0), rolagem({ id: 'bia:1', characterId: 'bia' }), 100)
  l = chegou(l, rolagem({ id: 'ana:2' }), 200)
  expect(l.map(a => a.rolagem.id)).toEqual(['ana:2', 'bia:1'])
})
it('trocar o dado que conta não joga de novo nem renova o prazo', () => {
  const antes = chegou([], rolagem(), 0), depois = chegou(antes, rolagem({ total: 19 }), 5000)
  expect(pessoa(depois[0]).vez).toBe(pessoa(antes[0]).vez)
  expect(depois[0].desde).toBe(0)
})
it('na rerrolagem cai só aquele dado, e depois todos voltam parados', () => {
  let l: readonly NaCaixa[] = chegou([], rolagem({ only: 1 }), 0)
  expect(pessoa(l[0])).toMatchObject({ dados: [{ faces: 6, valor: 4 }], parado: false, total: null })
  l = parou(l, 'ana', pessoa(l[0]).vez)
  expect(pessoa(l[0])).toMatchObject({ parado: true, total: 21 })
  expect(pessoa(l[0]).dados).toHaveLength(2)
})
it('quem abre a tela depois vê os dados já parados, e o aviso de uma jogada antiga não vale para a nova', () => {
  const l = chegou([], rolagem({ age: 5000 }), 5000)
  expect(l[0].desde).toBe(0)
  expect(pessoa(l[0])).toMatchObject({ parado: true, total: 21 })
  const nova = chegou(l, rolagem({ id: 'ana:2' }), 6000)
  expect(pessoa(parou(nova, 'ana', pessoa(l[0]).vez)[0]).total).toBeNull()
})
