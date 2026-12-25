import { textoDaExclusao } from './logica'
import { describe, expect, it } from 'vitest'
import { contar, nomeDaNota, visiveis } from './logica'

const NOTAS = [
  { id: 'a', areaId: 'sessoes', titulo: 'Sessão 1', texto: 'Chegada ao setor 4.' },
  { id: 'b', areaId: 'pessoas', titulo: '', texto: 'Irene cobriu minha ronda.\nConfia em mim.' },
  { id: 'c', areaId: 'sessoes', titulo: 'Sessão 3', texto: 'O elevador parou.', fixada: true },
]

describe('fichário', () => {
  it('filtra por área e põe as fixadas primeiro', () => {
    expect(visiveis(NOTAS, 'sessoes').map(n => n.id)).toEqual(['c', 'a'])
    expect(visiveis(NOTAS, null).map(n => n.id)).toEqual(['c', 'a', 'b'])
  })
  it('busca no título e no texto sem acento', () => {
    expect(visiveis(NOTAS, null, ' SESSAO ').map(n => n.id)).toEqual(['c', 'a'])
    expect(visiveis(NOTAS, 'pessoas', 'elevador')).toEqual([])
  })
  it('conta e dá nome à nota sem título', () => {
    expect(contar(NOTAS, null)).toBe(3)
    expect(contar(NOTAS, 'sessoes')).toBe(2)
    expect(nomeDaNota(NOTAS[1])).toBe('Irene cobriu minha ronda.')
    expect(nomeDaNota({ id: 'd', titulo: ' ', texto: '' })).toBe('Sem título')
  })
})

it('excluir a área diz que as notas ficam', () => {
  expect(textoDaExclusao('Pistas', 0)).toContain('vazia')
  expect(textoDaExclusao('Pistas', 1)).toContain('A anotação dela continua')
  expect(textoDaExclusao('Pistas', 4)).toContain('As 4 anotações dela continuam')
})
