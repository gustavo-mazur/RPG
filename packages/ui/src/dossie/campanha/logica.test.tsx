import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PastaDeCampanha } from '.'
import { contagem, lotacao, nomeValido } from './logica'

const gente = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `${i}`, nome: `Pessoa ${i}` }))

describe('pasta de campanha', () => {
  it('mostra os que cabem e conta o resto', () => {
    expect([0, 1, 3, 8, 14].map(n => [lotacao(gente(n)).vistos.length, lotacao(gente(n)).resto]))
      .toEqual([[0, 0], [1, 0], [3, 0], [2, 6], [2, 12]])
    expect([0, 1, 3].map(contagem)).toEqual(['Ninguém na mesa ainda', '1 personagem', '3 personagens'])
  })

  it('só aceita nome preenchido e dentro do limite', () => {
    expect(nomeValido('  Turno   da madrugada ')).toBe('Turno da madrugada')
    expect(nomeValido('   ')).toBeNull()
    expect(nomeValido('a'.repeat(81))).toBeNull()
  })

  it('não põe botão dentro de botão', () => {
    const html = renderToStaticMarkup(<PastaDeCampanha tipo="jogador" titulo="O andar" mestre="Helena" colegas={gente(2)}
      aoAbrir={() => {}} aoLevarFicha={() => {}} aoSair={() => {}} />)
    expect(html).not.toMatch(/<button(?:(?!<\/button>).)*<button/s)
    expect(html).toContain('Levar ficha')
    expect(html).toContain('Sair da campanha')
  })
})
