import { describe, expect, it } from 'vitest'
import { passos } from '../pecas/Rolete'
import { juntar, type NaLista } from './lista'

type I = { id: string }
const parada = (...ids: string[]): NaLista<I>[] => ids.map(id => ({ item: { id }, saindo: false, novo: false }))
const ver = (l: NaLista<I>[]) => l.map(n => n.item.id + (n.saindo ? '-' : '') + (n.novo ? '+' : '')).join(' ')
const itens = (...ids: string[]) => ids.map(id => ({ id }))

describe('lista de condições', () => {
  it('quem saiu continua no lugar', () => {
    expect(ver(juntar(parada('a', 'b', 'c'), itens('a', 'c')))).toBe('a b- c')
    expect(ver(juntar(parada('a', 'b'), itens('b')))).toBe('a- b')
  })
  it('duas saídas seguidas mantêm a ordem', () => {
    const uma = juntar(parada('a', 'b', 'c'), itens('b', 'c'))
    expect(ver(juntar(uma, itens('c')))).toBe('a- b- c')
  })
  it('todas saem juntas', () => { expect(ver(juntar(parada('a', 'b'), []))).toBe('a- b-') })
  it('a nova entra marcada, e quem ficou não', () => { expect(ver(juntar(parada('a'), itens('a', 'b')))).toBe('a b+') })
  it('se volta no meio da saída, só a nova fica', () => {
    const saindo = juntar(parada('a', 'b'), itens('b'))
    expect(ver(juntar(saindo, itens('a', 'b')))).toBe('a+ b')
  })
})

describe('passos do rolete', () => {
  it('vai pelo sentido do número', () => {
    expect([passos(1, 2, true), passos(9, 0, true), passos(5, 2, true)]).toEqual([1, 1, 7])
    expect([passos(2, 1, false), passos(0, 9, false), passos(4, 7, false)]).toEqual([-1, -1, -7])
  })
})
