import { describe, expect, it } from 'vitest'
import { DESENHOS } from './desenhos'
import { descreverItem, textoDosEspacos } from './texto'

describe('itens', () => {
  it('escreve a placa', () => {
    expect(textoDosEspacos(1)).toBe('1 espaço')
    expect(textoDosEspacos(2)).toBe('2 espaços')
    expect(textoDosEspacos(1.5)).toBe('1,5 espaços')
    expect(textoDosEspacos(null)).toBe('Sem espaço definido')
    expect(textoDosEspacos(3, 3)).toBe('× 3 · 3 espaços')
    expect(textoDosEspacos(null, 3)).toBe('× 3')
  })

  it('descreve o item para o leitor de tela', () => {
    expect(descreverItem({ nome: 'Ração', tipo: 'item', espacos: 3, quantidade: 3, descricao: 'Uma por dia.' }))
      .toBe('Ração, item, quantidade 3, 3 espaços. Uma por dia.')
    expect(descreverItem({ nome: 'Machadinha', tipo: 'arma', espacos: 1, emUso: true, semProficiencia: true }))
      .toBe('Machadinha, arma, 1 espaço, em uso, sem proficiência.')
  })

  it('tem um desenho com silhueta para cada tipo', () => {
    expect(Object.keys(DESENHOS)).toEqual(['arma', 'armadura', 'escudo', 'kit', 'item'])
    for (const d of Object.values(DESENHOS)) expect(d.silhueta.length).toBeGreaterThan(0)
  })
})
