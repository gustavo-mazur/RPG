import { describe, expect, it } from 'vitest'
import { dividir } from './divisao'

describe('fita dos implantes', () => {
  it('soma ao limite o que cada implante instalado cobre, em ordem', () => {
    const { total, placas } = dividir(3, [{ id: 'a', custo: 2 }, { id: 'b', custo: 2, instalado: false }, { id: 'c', custo: 1 }])
    expect(total).toBe(6)
    expect(placas).toEqual([{ id: 'a', inicio: 3, tamanho: 2 }, { id: 'c', inicio: 5, tamanho: 1 }])
  })
  it('aguenta limite zero ou negativo sem implantes', () => {
    expect(dividir(-2, []).total).toBe(0)
  })
})
