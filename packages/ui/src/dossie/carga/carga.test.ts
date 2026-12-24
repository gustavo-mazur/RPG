import { describe, expect, it } from 'vitest'
import { arrumar, cegos, frase, type ItemCarregado } from './carga'

const itens = (...e: (number | null)[]): ItemCarregado[] => e.map((espacos, i) => ({ id: `${i}`, nome: `Item ${i}`, espacos }))
const area = (l: { largura: number }[]) => l.reduce((s, v) => s + v.largura, 0) / 2

describe('estojo de carga', () => {
  it('um item é um bloco, do tamanho dos seus espaços', () => {
    const a = arrumar(itens(1, 2), 12)
    expect(a.blocos.map(b => b.lugar.largura)).toEqual([2, 4])
    expect(area(a.vagas)).toBe(9)
  })
  it('preparados vêm primeiro', () => {
    expect(arrumar([...itens(1), { id: 'p', nome: 'Faca', espacos: 1, preparado: true }], 12).blocos[0]!.item.id).toBe('p')
  })
  it('o que passa do limite fica fora e volta quando o limite cresce', () => {
    const a = arrumar(itens(2, 2, 2), 4)
    expect([a.total, a.excesso, a.livres, a.fora.map(i => i.id)]).toEqual([6, 2, 0, ['2']])
    expect(arrumar(itens(2, 2, 2), 6)).toMatchObject({ excesso: 0, fora: [], cheia: true })
  })
  it('um bloco não se parte entre linhas, e as vagas continuam somando o que sobra', () => {
    const a = arrumar(itens(4, 4, 4), 16)
    expect(a.blocos.map(b => b.lugar.linha)).toEqual([0, 1, 2])
    expect(area(a.vagas)).toBe(4)
  })
  it('meio espaço é meio bloco; zero e sem informação não viram bloco', () => {
    const a = arrumar(itens(0.5, 0, null), 2)
    expect(a.blocos.map(b => b.lugar.largura)).toEqual([1])
    expect([area(a.vagas), a.semBloco.length]).toEqual([1.5, 2])
  })
  it('sem limite definido não há excesso nem vaga', () => {
    expect(arrumar(itens(3), null)).toMatchObject({ excesso: 0, livres: null, vagas: [] })
  })
  it('o que passa da capacidade na linha é tampado', () => {
    expect(cegos([{ linha: 0, coluna: 0, largura: 2 }], 6)).toEqual([{ linha: 0, coluna: 2, largura: 10 }])
    expect(cegos([], 6)).toEqual([{ linha: 0, coluna: 0, largura: 12 }])
    expect(cegos([{ linha: 0, coluna: 0, largura: 12 }], 6)).toEqual([])
  })
  it('a leitura é uma frase', () => {
    expect(frase(arrumar(itens(0.1, 0.2), 12), 12)).toBe('Carga: 0,3 de 12 espaços, preparados 0, carregados 0,3, livres 11,7.')
    expect(frase(arrumar(itens(1, 1), 1), 1)).toContain('1 espaço acima do limite. Fora do estojo: Item 1.')
  })
})
