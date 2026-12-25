import { describe, expect, it } from 'vitest'
import { motivoTravado, textoDaSituacao, type Etapa } from './logica'

const e = (nome: string, situacao: Etapa['situacao'], faltam?: number): Etapa => ({ id: nome, nome, situacao, faltam })

describe('trilho de etapas', () => {
  it('diz a situação de cada etapa', () => {
    expect([e('a', 'a-fazer'), e('b', 'completa'), e('c', 'falta', 12)].map(textoDaSituacao)).toEqual(['a fazer', 'completa', 'falta 12'])
  })
  it('explica por que não conclui, só com o que não está completo', () => {
    expect(motivoTravado([e('Perfil', 'completa'), e('Habilidades', 'falta', 1), e('Revisão', 'a-fazer')]))
      .toBe('Para concluir, termine: Habilidades (falta 1), Revisão.')
    expect(motivoTravado([e('Perfil', 'completa')])).toBe('Ainda não dá para concluir.')
  })
})
