import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { effects, forms } from '@rpg/catalog'
import { Cartucho, VagaDeCartucho } from './Cartucho'
import { encolher, silhueta } from './formas'
import { ICONES_ESSENCIA } from './icones'

describe('cartuchos', () => {
  it('tem um ícone para cada forma e efeito do livro, todos diferentes', () => {
    expect(Object.keys(ICONES_ESSENCIA).sort()).toEqual([...forms, ...effects].map(i => i.id).sort())
    const desenhos = Object.values(ICONES_ESSENCIA).map(d => JSON.stringify(d))
    expect(new Set(desenhos).size).toBe(desenhos.length)
    expect(desenhos.join()).not.toMatch(/NaN|undefined|Infinity/)
  })

  it('encolhe o polígono com a mesma espessura em todos os lados', () => {
    expect(encolher([[0, 0], [10, 0], [10, 10], [0, 10]], 2)).toEqual([[2, 2], [8, 2], [8, 8], [2, 8]])
    for (const [x, y] of encolher(silhueta('forma', 176), 10)) expect(x > 0 && x < 184 && y > 0 && y < 176).toBe(true)
  })

  it('é botão com estado quando tem ação e imagem quando não tem', () => {
    const botao = renderToStaticMarkup(<Cartucho nome="Dano" frase="fere um alvo." icone="dano" escolhido aoEscolher={() => {}} />)
    expect(botao).toContain('<button')
    expect(botao).toContain('aria-pressed="true"')
    expect(botao).toContain('aria-label="Dano, efeito: fere um alvo."')
    expect(renderToStaticMarkup(<Cartucho nome="Dano" icone="dano" />)).toContain('role="img"')
    expect(renderToStaticMarkup(<VagaDeCartucho tipo="forma" aoEscolher={() => {}} />)).toContain('aria-label="Adicionar forma"')
  })
})
