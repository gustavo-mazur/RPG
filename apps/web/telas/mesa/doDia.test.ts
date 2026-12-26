import { expect, it } from 'vitest'
import type { RolagemDoDia, RolagemDoMestre, RolagemRecebida } from '../../rede/rolagens'
import { aVista, juntar, linhaDoDia, DOZE_HORAS, recebeu, semVelhas, type Linha } from './doDia'

const dado = (value: number) => ({ faces: 20, value, kept: true })
const deJogador = (m: Partial<RolagemRecebida> = {}): RolagemDoDia => ({ kind: 'player', roll: {
  id: 'ana:1', characterId: 'ana', name: 'Vento', color: 'azul', test: 'Luta', set: 'circuito', total: 17, only: null, hidden: false, age: 0, dice: [dado(17)], ...m,
} })
const doMestre = (m: Partial<RolagemDoMestre> = {}): RolagemDoDia => ({ kind: 'master', roll: {
  id: 'mestre-1', color: 'roxo', test: 'Guarda', set: 'astrolabio', hidden: true, revealed: false, age: 0, groups: [{ dice: [dado(3)], total: 5 }, { dice: [dado(9)], total: 11 }], ...m,
} })
const ids = (l: readonly Linha[]) => l.map(x => x.roll.id)

it('a mais nova fica em cima, e o evento repetido não faz linha dupla', () => {
  let l = recebeu([], deJogador(), 1000)
  l = recebeu(l, doMestre(), 2000)
  l = recebeu(l, doMestre({ age: 300 }), 2300)
  expect(ids(l)).toEqual(['mestre-1', 'ana:1'])
})
it('trocar o dado que conta muda a linha no lugar', () => {
  let l = recebeu(recebeu([], deJogador(), 1000), doMestre(), 2000)
  l = recebeu(l, deJogador({ total: 12 }), 9000)
  expect(ids(l)).toEqual(['mestre-1', 'ana:1'])
  expect(l[1]).toMatchObject({ feitaEm: 1000, roll: { total: 12 } })
})
it('a revelada continua no lugar e com a hora em que foi feita, e nada a esconde de novo', () => {
  let l = recebeu(recebeu([], doMestre(), 1000), deJogador(), 2000)
  l = recebeu(l, doMestre({ hidden: false, revealed: true }), 60_000)
  l = recebeu(l, doMestre(), 60_100)
  expect(ids(l)).toEqual(['ana:1', 'mestre-1'])
  expect(l[1]).toMatchObject({ feitaEm: 1000, roll: { hidden: false, revealed: true } })
})
it('a revelação que chega antes da lista ganha a hora certa quando a lista vem', () => {
  let l = recebeu([], doMestre({ hidden: false, revealed: true }), 100_000)
  l = juntar(l, [doMestre({ hidden: false, revealed: true, age: 80_000 })], 99_000, 100_500)
  expect(l[0].feitaEm).toBe(20_500)
})
it('a resposta pedida antes não desfaz o que chegou depois', () => {
  let l = juntar([], [deJogador({ age: 500 }), doMestre({ age: 900 })], 0, 1000)
  l = recebeu(l, doMestre({ hidden: false, revealed: true }), 5000)
  l = recebeu(l, deJogador({ total: 12 }), 5000)
  l = recebeu(l, deJogador({ id: 'ana:2' }), 5100)
  l = juntar(l, [deJogador({ age: 4600 }), doMestre({ age: 5000 })], 4900, 5200)
  expect(ids(l)).toEqual(['ana:2', 'ana:1', 'mestre-1'])
  expect(l[1].roll).toMatchObject({ total: 12 })
  expect(l[2].roll).toMatchObject({ revealed: true })
})
it('ao reconectar, a lista traz o que faltou e larga o que a API já não tem', () => {
  let l = recebeu(recebeu([], deJogador({ id: 'ana:0' }), 1000), deJogador(), 2000)
  l = juntar(l, [deJogador({ id: 'ana:2', age: 100 }), deJogador({ total: 9, age: 8000 })], 9900, 10_000)
  expect(ids(l)).toEqual(['ana:2', 'ana:1'])
  expect(l[1].roll).toMatchObject({ total: 9 })
})
it('passadas doze horas a linha sai; antes disso, nada muda', () => {
  const l = recebeu(recebeu([], deJogador(), 0), doMestre(), 5000)
  expect(semVelhas(l, DOZE_HORAS - 1)).toBe(l)
  expect(ids(semVelhas(l, DOZE_HORAS))).toEqual(['mestre-1'])
})
it('com os dados no ar, a lista ainda não conta o resultado', () => {
  const l = recebeu(recebeu([], deJogador(), 0), doMestre(), 10)
  const noAr = (id: string, parou: boolean) => ({ parou, rolagem: { id } })
  expect(ids(aVista(l, [noAr('ana:1', true), noAr('mestre-1', false)]))).toEqual(['ana:1'])
  // A revelada cai com outro nome na caixa: a linha dela, já conhecida, não some.
  expect(aVista(l, [noAr('mestre-1:revelada', false)])).toHaveLength(2)
})
it('só a secreta do mestre pode ser revelada', () => {
  const linha = (r: RolagemDoDia) => linhaDoDia(recebeu([], r, new Date(2026, 11, 26, 21, 5).getTime())[0])
  expect(linha(doMestre())).toMatchObject({ id: 'mestre-1', nome: 'Mestre', teste: 'Guarda', hora: '21:05', cor: 'roxo', conjunto: 'astrolabio', oculta: true, podeRevelar: true, revelada: false })
  expect(linha(doMestre()).grupos.map(g => g.total)).toEqual([5, 11])
  expect(linha(doMestre({ hidden: false, revealed: true }))).toMatchObject({ oculta: false, podeRevelar: false, revelada: true })
  expect(linha(doMestre({ hidden: false }))).toMatchObject({ oculta: false, podeRevelar: false, revelada: false })
  expect(linha(deJogador({ hidden: true }))).toMatchObject({ nome: 'Vento', oculta: true, podeRevelar: false, grupos: [{ dados: [{ faces: 20, valor: 17, mantido: true }], total: 17 }] })
})
