import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { fila, vizinho } from './fila'
import { GavetaDePersonagens } from './GavetaDePersonagens'

const itens = (...ids: string[]) => ids.map(id => ({ id }))
const resumo = (l: ReturnType<typeof fila>) => l.map(n => n.item.id + (n.saindo ? '!' : '')).join(' ')

describe('arquivo de personagens', () => {
  it('mantém o excluído no lugar até o triturador terminar', () => {
    const antes = fila([], itens('a', 'b', 'c'))
    const depois = fila(antes, itens('a', 'c', 'd'))
    expect(resumo(depois)).toBe('a b! c d')
    expect(resumo(fila(depois, itens('a', 'c', 'd')))).toBe('a b! c d')
  })

  it('passa o foco para quem ocupou o lugar, senão para o anterior', () => {
    expect(vizinho(['a', 'c'], 1)).toBe('c')
    expect(vizinho(['a', 'b'], 2)).toBe('b')
    expect(vizinho([], 0)).toBeUndefined()
  })

  it('gaveta vazia convida a criar', () => {
    const nada = () => {}
    const html = renderToStaticMarkup(createElement(GavetaDePersonagens,
      { personagens: [], etapas: [], aoCriar: nada, aoAbrir: nada, aoContinuar: nada, aoDuplicar: nada, aoExcluir: nada }))
    expect(html).toContain('Seu primeiro recruta')
    expect(html).toContain('Criar personagem')
  })
})
