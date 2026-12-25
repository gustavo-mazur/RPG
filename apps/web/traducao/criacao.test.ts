import { describe, expect, it } from 'vitest'
import { etapaPreenchida, foraDoLimite, pendenciasPorEtapa } from './criacao'
import { recruta, vazia } from './fichas'

describe('criação', () => {
  it('acha a última etapa com algo escrito', () => {
    const s = vazia()
    expect(etapaPreenchida(s)).toBe(1)
    expect(etapaPreenchida({ ...s, name: 'Vento' })).toBe(1)
    expect(etapaPreenchida({ ...s, aspects: { ...s.aspects, defesa: 1 } })).toBe(2)
    expect(etapaPreenchida({ ...s, abilities: [{ id: 'inabalavel' }] })).toBe(4)
    expect(etapaPreenchida({ ...s, essence: { ...s.essence, concept: 'Ar' } })).toBe(5)
    expect(etapaPreenchida(recruta())).toBeGreaterThanOrEqual(5)
  })
  it('só cobra as etapas alcançadas', () => {
    expect(pendenciasPorEtapa(vazia(), 1)).toEqual([{ lugar: 1, nome: 'Perfil', textos: ['Informe o nome do personagem.'] }])
    expect(pendenciasPorEtapa(vazia(), 3).map(g => g.lugar)).toEqual([1, 2, 3])
    expect(pendenciasPorEtapa(recruta(), 7)).toEqual([])
  })
  it('diz qual parte passou do limite', () => {
    expect(foraDoLimite(vazia())).toBeNull()
    expect(foraDoLimite({ ...vazia(), money: -5e9 })).toBe('Confira Dinheiro: o valor passa do limite.')
  })
})
