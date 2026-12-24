import { describe, expect, it } from 'vitest'
import { comSinal, fazerConta, janelas, lerValor } from './conta'

describe('caixa de dinheiro', () => {
  it('lê o valor digitado', () => {
    expect(['', '25', '12,5', '12.5', '1.250'].map(lerValor)).toEqual([0, 25, 12.5, 12.5, 1250])
    expect(['1,2,3', ',', '1,234'].map(lerValor).every(Number.isNaN)).toBe(true)
  })
  it('só avisa que falta quando a saída passa do saldo', () => {
    expect(fazerConta(140, { tipo: 'saida', valor: '25' })).toMatchObject({ novo: 115, falta: 0 })
    expect(fazerConta(140, { tipo: 'saida', valor: '140' })).toMatchObject({ novo: 0, falta: 0 })
    expect(fazerConta(140, { tipo: 'saida', valor: '150' }).falta).toBe(10)
    expect(fazerConta(0, { tipo: 'entrada', valor: '150' })).toMatchObject({ novo: 150, falta: 0 })
    expect(fazerConta(0.3, { tipo: 'saida', valor: '0,1' }).novo).toBe(0.2)
  })
  it('monta as janelas e o sinal', () => {
    const texto = (v: number) => janelas(v).map(j => j.c).join('')
    expect([0, 5, 140, 123456, 12.5].map(texto)).toEqual(['000', '005', '140', '123.456', '012,50'])
    expect(comSinal(-25)).toBe('−25')
  })
})
