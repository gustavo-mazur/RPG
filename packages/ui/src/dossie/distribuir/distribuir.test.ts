import { describe, expect, it } from 'vitest'
import { motivos, vagas } from './logica'

describe('distribuir atributos', () => {
  const l = { minimo: 1, maximo: 3, livres: 1 }
  it('desliga nos limites e diz o motivo', () => {
    expect(motivos(2, l)).toEqual({ menos: '', mais: '' })
    expect(motivos(1, l).menos).toBe('No mínimo')
    expect(motivos(3, l).mais).toBe('No máximo')
    expect(motivos(2, { ...l, livres: 0 }).mais).toBe('Sem pontos livres')
  })
  it('tem vaga para cada peso', () => {
    expect(vagas(0, 3)).toBe(3)
    expect(vagas(5, 5)).toBe(5)
    expect(vagas(4, 3)).toBe(4)
  })
})
