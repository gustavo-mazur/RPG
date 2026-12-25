import { sectionErrors } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { describe, expect, it } from 'vitest'
import { mudarAspecto, mudarAtributo } from './atributos'
import { completa, recruta, TODAS } from './fichas'
import { estante, porNivel } from './habilidades'
import { mudarGrau } from './pericias'
import { alternarTreino, comVagas, contas, faltaNaHabilidade, textoDaPericia, totaisDaEdicao, treinamento, vagasDaEdicao, vinculos } from './personagem'

const com = (s: Sheet, mudanca: Partial<Sheet>): Sheet => ({ ...s, ...mudanca })

describe('Números', () => {
  it('mostra o antes e o depois só do que muda', () => {
    const s = recruta()
    expect(totaisDaEdicao(s, s)).toEqual(['PV máx. 17', 'PE máx. 6', 'Sobrecarga máx. 5', 'Defesa 12'])
    expect(totaisDaEdicao(s, com(s, mudarAtributo(s, 'vigor', 2)))).toEqual(['PV máx. 17 → 13', 'PE máx. 6', 'Sobrecarga máx. 5 → 4', 'Defesa 12'])
  })
  it('as parcelas somam o total em toda ficha', () => {
    for (const [, s] of TODAS) for (const { id, total, parcelas } of contas(s)) {
      if (id === 'ser') continue
      expect(parcelas.reduce((n, p) => n + Number(p.valor.replace('−', '-')), 0), id).toBe(parseFloat(total))
    }
  })
})

describe('Edição', () => {
  it('a Cognição menor deixa a perícia sem vaga, sem apagar nem impedir de salvar', () => {
    const s = com(recruta(), { attributes: { ...recruta().attributes, cognicao: 2, forca: 1 } })
    const antes = com(s, mudarGrau(s, 'furtividade', 1))
    const depois = comVagas(antes, com(antes, mudarAtributo(antes, 'cognicao', 1)))
    expect(depois.skills).toHaveLength(antes.skills.length)
    expect(vagasDaEdicao(depois).find(v => v.id === 'free')).toMatchObject({ nome: 'Livres', usadas: 1, total: 1 })
    expect(sectionErrors(antes, depois, 'character')).toEqual([])
  })
  it('só o empate é escolha, e cabe até três', () => {
    const s = recruta()
    expect(treinamento(s)).toMatchObject({ fixos: ['Defesa', 'Adaptação', 'Combate'], empatados: [], faltam: 0 })
    const empate = com(s, mudarAspecto(s, 'combate', 0))
    expect(treinamento(empate)).toMatchObject({ fixos: ['Defesa', 'Adaptação'], faltam: 1 })
    const escolhida = com(empate, alternarTreino(empate, 'criacao'))
    expect(treinamento(escolhida)).toMatchObject({ todos: ['Defesa', 'Adaptação', 'Criação'], faltam: 0 })
    expect(treinamento(escolhida).empatados.filter(e => e.pode).map(e => e.aspecto)).toEqual(['criacao'])
    expect(treinamento(com(escolhida, alternarTreino(escolhida, 'criacao'))).faltam).toBe(1)
  })
  it('liga cada habilidade ao que ela aceita', () => {
    const s = com(completa(), { abilities: [{ id: 'afinidade', target: 'a' }, { id: 'afinidade' }, { id: 'despertar-simples' }, { id: 'guardiao' }] })
    expect(vinculos(s, '0:afinidade')).toMatchObject({ alvo: 'carta', atual: 'a' })
    const opcoes = Object.fromEntries(vinculos(s, '1:afinidade')!.opcoes.map(o => [o.id, o.indisponivel]))
    expect(opcoes).toEqual({ a: 'já escolhida', b: undefined, d: 'naipe não dominado', e: 'naipe não dominado' })
    expect(vinculos(s, '2:despertar-simples')!.opcoes.map(o => o.id)).toEqual(['clarao', 'muro', 'sem-custo'])
    expect(vinculos(s, '3:guardiao')).toBeNull()
  })
  it('diz o que falta na habilidade', () => {
    const s = recruta()
    expect(faltaNaHabilidade(s, 'Guardião')).toBeUndefined()
    expect(faltaNaHabilidade(com(s, mudarAspecto(s, 'defesa', 1)), 'Guardião')).toBe('Aspecto insuficiente para Guardião.')
  })
})

it('a estante sai em ordem de nível, e a perícia só com os atributos do livro', () => {
  expect(porNivel(estante(recruta(), 'introspeccao').pastas).map(p => p.nivel)).toEqual([1, 1, 1, 2, 2, 3])
  expect(textoDaPericia('furtividade')).toMatchObject({ atributos: ['Destreza'], aspectos: ['Combate', 'Manipulação'] })
})
