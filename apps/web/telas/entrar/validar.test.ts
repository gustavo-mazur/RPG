import { describe, expect, it } from 'vitest'
import { CAMPOS, validar } from './validar'

const conferir = (modo: keyof typeof CAMPOS, valores: Record<string, string>) => validar(CAMPOS[modo], campo => valores[campo] ?? '')

describe('validar', () => {
  it('aponta um erro por campo', () => {
    expect(conferir('criar', { nome: '  ', email: 'ana', senha: 'curta' }).erros).toEqual({
      nome: 'Informe o nome.', email: 'Informe um e-mail válido.', senha: 'Use pelo menos 8 caracteres.',
    })
  })
  it('apara nome e e-mail, mas não a senha', () => {
    expect(conferir('criar', { nome: ' Ana ', email: ' ana@example.org ', senha: ' com espaço ' })).toEqual({
      valores: { nome: 'Ana', email: 'ana@example.org', senha: ' com espaço ' }, erros: {},
    })
  })
  it('segue os limites da API', () => {
    const senha = (tamanho: number) => conferir('entrar', { email: 'ana@example.org', senha: 'x'.repeat(tamanho) }).erros.senha
    expect([7, 8, 128, 129].map(n => !senha(n))).toEqual([false, true, true, false])
  })
  it('só confere os campos do modo', () => {
    expect(conferir('recuperar', { email: 'ana@example.org' }).erros).toEqual({})
  })
})
