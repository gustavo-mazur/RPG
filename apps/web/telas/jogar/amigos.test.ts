import { expect, it } from 'vitest'
import type { RolagemDoMestre, RolagemRecebida } from '../../rede/rolagens'
import { chegou, chegouDoMestre, NA_CAIXA, noPrazo, PACIENCIA, parou, pessoa, proximoPrazo, SUSPENSE, suspenseAte, type NaCaixa } from './amigos'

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

const grupo = (value: number) => ({ dice: [{ faces: 20, value, kept: true }], total: value + 2 })
const doMestre = (m: Partial<RolagemDoMestre> = {}): RolagemDoMestre => ({
  id: 'm:1', test: 'Guarda · Ataque', set: 'astrolabio', color: 'vermelho', hidden: false, revealed: false, age: 0, groups: [grupo(11)], ...m,
})
const ids = (l: readonly NaCaixa[]) => l.map(a => a.rolagem.characterId)

it('cada grupo do mestre tem o seu lugar, e o número só aparece com mais de um', () => {
  expect(chegouDoMestre([], doMestre(), 0).map(pessoa)).toMatchObject([{ id: 'mestre:0', nome: 'Mestre', teste: 'Guarda · Ataque', cor: 'vermelho', conjunto: 'astrolabio' }])
  const l = noPrazo(chegouDoMestre([], doMestre({ groups: [11, 12, 13, 14, 15, 16].map(grupo) }), 0), PACIENCIA).map(pessoa)
  expect(l.map(p => p.id)).toEqual([0, 1, 2, 3, 4, 5].map(i => 'mestre:' + i))
  expect(l[1]).toMatchObject({ teste: 'Guarda · Ataque', grupo: 2, dados: [{ faces: 20, valor: 12, mantido: true }], total: 14 })
})
it('a rolagem nova do mestre tira todos os grupos da anterior e deixa os jogadores no lugar', () => {
  let l = chegouDoMestre([], doMestre({ groups: [grupo(1), grupo(2), grupo(3)] }), 0)
  l = chegou(chegou(l, rolagem(), 100), rolagem({ id: 'bia:1', characterId: 'bia' }), 200)
  const ana = l[3], bia = l[4]
  l = chegouDoMestre(l, doMestre({ id: 'm:2', groups: [grupo(4)] }), 300)
  expect(ids(l)).toEqual(['mestre:0', 'ana', 'bia'])
  expect(l[0].rolagem).toMatchObject({ id: 'm:2', total: 6 })
  expect([l[1], l[2]]).toEqual([ana, bia])
  // Os que sobram vão para o fim, sem empurrar ninguém.
  expect(ids(chegouDoMestre(l, doMestre({ id: 'm:3', groups: [grupo(5), grupo(6)] }), 400))).toEqual(['mestre:0', 'ana', 'bia', 'mestre:1'])
})
it('a mesma rolagem do mestre repetida não joga de novo nem renova o prazo', () => {
  const r = doMestre({ groups: [grupo(1), grupo(2)] }), l = parou(chegouDoMestre([], r, 0), 'mestre:0', 'm:1:todos')
  expect(chegouDoMestre(l, { ...r, age: 900 }, 1000)).toEqual(l)
  expect(chegouDoMestre(l, r, 1000)).toEqual(l)
})
it('a revelada joga de novo para quem já viu a secreta, e o eco da secreta não a desfaz', () => {
  const secreta = doMestre({ hidden: true }), revelada = doMestre({ revealed: true })
  const antes = noPrazo(chegouDoMestre([], secreta, 0), PACIENCIA), l = chegouDoMestre(antes, revelada, 5000)
  expect(pessoa(antes[0])).toMatchObject({ oculta: true, parado: true })
  expect(pessoa(l[0])).toMatchObject({ oculta: false, parado: false, total: null })
  expect(pessoa(l[0]).vez).not.toBe(pessoa(antes[0]).vez)
  expect(l[0].desde).toBe(5000)
  expect(chegouDoMestre(l, secreta, 5100)).toEqual(l)
  expect(chegouDoMestre(l, { ...revelada, age: 100 }, 5100)).toEqual(l)
})
it('um reenvio atrasado do mestre não troca a rolagem mais nova, e o que passou do prazo nem entra', () => {
  const l = chegouDoMestre([], doMestre({ id: 'm:2' }), 5000)
  expect(chegouDoMestre(l, doMestre({ age: 3000 }), 6000)).toEqual(l)
  expect(chegouDoMestre(l, doMestre({ id: 'm:3', age: 500 }), 6000)[0].rolagem.id).toBe('m:3')
  expect(chegouDoMestre([], doMestre({ age: NA_CAIXA }), 20_000)).toEqual([])
  expect(noPrazo(chegou([], rolagem({ age: NA_CAIXA }), 20_000), 20_000)).toHaveLength(0)
  expect(pessoa(chegouDoMestre([], doMestre({ age: 5000 }), 5000)[0])).toMatchObject({ parado: true, total: 13 })
})
it('a rolagem oculta de um jogador chega marcada', () => {
  expect(pessoa(chegou([], rolagem({ hidden: true }), 0)[0]).oculta).toBe(true)
  expect(pessoa(chegou([], rolagem(), 0)[0]).oculta).toBe(false)
})
it('o suspense dura dez segundos desde que o mestre o fez, e um novo renova o prazo', () => {
  expect(SUSPENSE).toBe(10_000)
  const ate = suspenseAte(0, 3000, 1000)
  expect(ate).toBe(8000)
  expect(suspenseAte(ate, 0, 5000)).toBe(15_000)
  // O reenvio de um antigo não encurta o atual nem abre o aviso de novo.
  expect(suspenseAte(15_000, 9000, 6000)).toBe(15_000)
  expect(suspenseAte(0, SUSPENSE, 20_000)).toBe(0)
})
