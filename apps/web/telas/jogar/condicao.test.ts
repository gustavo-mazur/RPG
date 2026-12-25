import { describe, expect, it } from 'vitest'
import { falta, paraEditar, paraSalvar, VAZIO } from './condicao'

describe('formulário de condição', () => {
  const tonto = { ...VAZIO, name: ' Tonto ', target: 'percepcao', value: '-2', remaining: '2' }
  it('salva os números e tira os espaços do nome', () =>
    expect(paraSalvar(tonto, () => 'x')).toEqual({ id: 'x', name: 'Tonto', description: '', origin: '', target: 'percepcao', value: -2, duration: 'round', remaining: 2 }))
  it('sem alvo não há valor, e sem prazo não há contagem', () =>
    expect(paraSalvar({ ...tonto, target: '', duration: 'manual' }, () => 'x')).toMatchObject({ value: 0, remaining: 0 }))
  it('editar mantém a mesma condição', () => {
    const c = paraSalvar(tonto, () => 'x')
    expect(paraSalvar(paraEditar(c), () => 'outro')).toEqual(c)
  })
  it('diz o que falta', () => {
    expect(falta(tonto)).toBeUndefined()
    expect(falta({ ...tonto, name: ' ' })).toMatch(/nome/)
    expect(falta({ ...tonto, value: '-' })).toMatch(/soma/)
    expect(falta({ ...tonto, remaining: '0' })).toMatch(/dura/)
    expect(falta({ ...tonto, remaining: '', duration: 'manual' })).toBeUndefined()
  })
})
