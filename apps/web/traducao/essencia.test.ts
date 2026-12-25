import { expect, it } from 'vitest'
import { mudarIdentidade, resumoDaEssencia, textoDaPeca } from './essencia'
import { completa as ficha } from './fichas'

const completa = ficha()

it('o texto da forma e do efeito vem do livro e diz quais manifestações usam', () => {
  const s = { ...completa, manifestations: completa.manifestations.slice(0, 1).map(t => ({ ...t, name: ' ', form: 'emanacao' as const, effects: ['dano' as const] })) }
  expect(textoDaPeca(s, 'forma', 'emanacao')).toMatchObject({ nome: 'Emanação', pagina: 40, replicacao: undefined, emUso: ['Sem nome'] })
  expect(textoDaPeca(s, 'efeito', 'dano')).toMatchObject({ nome: 'Dano', pagina: 42, emUso: ['Sem nome'] })
  expect(textoDaPeca(s, 'efeito', 'dano').replicacao).toContain('Gratuita')
  expect(textoDaPeca(s, 'efeito', 'protecao').emUso).toEqual([])
})
it('a identidade muda só o campo pedido, e o resumo conta os efeitos', () => {
  const { essence } = mudarIdentidade(completa, 'concept', 'Vibração')
  expect(essence).toEqual({ ...completa.essence, concept: 'Vibração' })
  expect(resumoDaEssencia({ ...completa, abilities: [], essence: { ...essence, effects: ['dano'] } })).toEqual(['Efeitos 1 de 5'])
})
