import { abilities, aspects, attributes, effects, forms, skills, suits } from '@rpg/catalog'
import { castOutcomes, essenceSigns, effectSign } from '@rpg/rules'
import { conditionSchema, itemSchema, manifestationSchema } from '@rpg/schemas'
import { ICONES_ESSENCIA, NOME_ASPECTO, ATRIBUTOS } from '@rpg/ui/src/dossie'
import { describe, expect, it } from 'vitest'
import {
  ALVOS, ASPECTOS_DA_PECA, ATRIBUTOS_DA_PECA, DESFECHOS, desenhoDoSinal, DURACOES, ICONES_DE_EFEITO, ICONES_DE_FORMA, NAIPES, PAPEIS,
  RESOLUCOES, SINAIS_SEM_DESENHO, TIPOS_DE_ITEM, USOS,
} from './vocabulario'

const ids = (lista: readonly { id: string }[]) => lista.map(x => x.id).sort()

describe('As tabelas cobrem o catálogo e o formato da ficha', () => {
  it.each([
    ['naipes', NAIPES, ids(suits), ['copas', 'espadas', 'ouros', 'paus']],
    ['tipos de item', TIPOS_DE_ITEM, [...itemSchema.shape.kind.options].sort(), ['arma', 'armadura', 'escudo', 'item', 'kit']],
    ['desfechos', DESFECHOS, [...castOutcomes].sort(), ['falha', 'interrupcao', 'sucesso']],
    ['papéis', PAPEIS, ['master', 'player'], ['jogador', 'mestre']],
    ['atributos', ATRIBUTOS_DA_PECA, ids(attributes), Object.keys(ATRIBUTOS).sort()],
    ['aspectos', ASPECTOS_DA_PECA, ids(aspects), Object.keys(NOME_ASPECTO).sort()],
    ['formas', ICONES_DE_FORMA, ids(forms), ids(forms)],
    ['efeitos', ICONES_DE_EFEITO, ids(effects), ids(effects)],
  ])('%s, nos dois sentidos', (_, tabela, daFicha, daPeca) => {
    expect([...tabela.daFicha].sort()).toEqual(daFicha)
    expect([...tabela.daPeca].sort()).toEqual(daPeca)
    for (const id of daFicha) expect(tabela.de(tabela.para(id))).toBe(id)
    expect(() => tabela.para('novidade')).toThrow('novidade')
    expect(() => tabela.de('novidade')).toThrow('novidade')
  })

  it('usa todos os ícones de Essência que existem', () =>
    expect([...ICONES_DE_FORMA.daPeca, ...ICONES_DE_EFEITO.daPeca].sort()).toEqual(Object.keys(ICONES_ESSENCIA).sort()))

  it('dá nome a cada alvo, resolução, duração e uso de habilidade', () => {
    expect(Object.keys(ALVOS).sort()).toEqual([...conditionSchema.shape.target.options].sort())
    expect(Object.keys(RESOLUCOES).sort()).toEqual([...manifestationSchema.shape.resolution.options].sort())
    expect(Object.keys(DURACOES).sort()).toEqual([...conditionSchema.shape.duration.options].sort())
    expect(Object.keys(USOS).sort()).toEqual([...new Set(abilities.map(a => a.usage))].sort())
  })

  it('segue os naipes do livro', () => {
    expect(suits.map(x => NAIPES.para(x.id))).toEqual(['espadas', 'copas', 'paus', 'ouros'])
    expect(skills.every(x => ALVOS[x.id] === x.name)).toBe(true)
  })
})

describe('Sinal da Essência', () => {
  it('tem um caminho para cada identificador, e o padrão para texto livre', () => {
    for (const sinal of essenceSigns) expect(desenhoDoSinal(sinal)).toMatch(/^M[\d.]/)
    expect(desenhoDoSinal(effectSign('Bocejos infinitos'))).toBe(desenhoDoSinal('padrao'))
  })
  it('lista os efeitos que ainda esperam desenho', () => {
    expect(SINAIS_SEM_DESENHO).toHaveLength(15)
    expect(desenhoDoSinal('protecao')).not.toBe(desenhoDoSinal('condicao'))
  })
})
