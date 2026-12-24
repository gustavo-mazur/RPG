import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { reagir } from './gaveta'
import { MarcaGrau } from './MarcaGrau'
import { Pericia, type PropsPericia } from './Pericia'
import { comSinal, contarDados, descrever, type Grau } from './texto'

const base: PropsPericia = { nome: 'Percepção', atributo: 'Brio', grau: 1, dados: [4, 4, 6], ajuste: -2, aoEscolher: () => {} }
const html = (p: Partial<PropsPericia> = {}) => renderToStaticMarkup(<Pericia {...base} {...p} />)

describe('gestos da gaveta', () => {
  const fechada = { aberta: false, escolhida: false }
  it('ponteiro e foco abrem sem escolher', () => {
    expect(reagir('ponteiro-entra', fechada)).toEqual({ aberta: true, escolher: false })
    expect(reagir('foco-entra', fechada)).toEqual({ aberta: true, escolher: false })
  })
  it('sair, desfocar e Esc fecham sem mexer na escolha', () => {
    for (const g of ['ponteiro-sai', 'foco-sai', 'escape', 'tocar-fora', 'tocar-gaveta'] as const)
      expect(reagir(g, { aberta: true, escolhida: true })).toEqual({ aberta: false, escolher: false })
  })
  it('clique, Enter e espaço escolhem', () => {
    expect(reagir('acionar', { aberta: true, escolhida: false })).toEqual({ aberta: true, escolher: true })
  })
  it('um toque abre e escolhe; em uma já escolhida e fechada, só abre', () => {
    expect(reagir('tocar-placa', fechada)).toEqual({ aberta: true, escolher: true })
    expect(reagir('tocar-placa', { aberta: false, escolhida: true })).toEqual({ aberta: true, escolher: false })
    expect(reagir('tocar-placa', { aberta: true, escolhida: true })).toEqual({ aberta: true, escolher: true })
  })
})

describe('textos', () => {
  it('usa o sinal de menos de verdade', () => { expect([comSinal(-2), comSinal(3)]).toEqual(['−2', '+3']) })
  it('agrupa os dados', () => {
    expect(contarDados([4, 4, 6])).toBe('2d4 e 1d6')
    expect(contarDados([])).toBe('sem dados')
  })
  it('descreve a peça toda', () => {
    expect(descrever({ nome: 'Luta', ajuste: 0, atributo: 'For', grau: 2, dados: [4, 6], resultado: 17 })).toBe('Luta, For, grau 2, 1d4 e 1d6, resultado 17')
  })
})

describe('Perícia', () => {
  it('diz estado e nome para leitor de tela', () => {
    expect(html()).toContain('aria-pressed="false" aria-label="Percepção −2, Brio, grau 1, 2d4 e 1d6"')
    expect(html({ escolhida: true, resultado: 17 })).toContain('aria-pressed="true" aria-label="Percepção −2, Brio, grau 1, 2d4 e 1d6, resultado 17"')
  })
  it.each([0, 1, 2, 3, 4, 5])('mostra %i dados na placa e na gaveta', n => {
    const s = html({ dados: ([4, 6, 8, 10, 12] as const).slice(0, n), aberta: true })
    expect(s.match(/dv-berco"/g) ?? []).toHaveLength(n)
    expect(s.includes('Sem dados')).toBe(n === 0)
  })
  it('só mostra o resultado de quem está escolhida', () => {
    expect(html({ resultado: 17 })).not.toContain('dv-plaqueta')
    expect(html({ resultado: 17, escolhida: true })).toContain('dv-plaqueta')
  })
  it('desligada não abre', () => { expect(html({ disabled: true, aberta: true })).not.toContain('data-aberta') })
  it.each([0, 1, 4, 5, 8] as Grau[])('a marca do grau %i tem essa quantidade de blocos', grau => {
    const s = renderToStaticMarkup(<MarcaGrau grau={grau} />)
    const d = [...s.matchAll(/<path fill="currentColor" d="([^"]+)"/g)].map(m => m[1]).join('')
    const cheios = d.split('M').length - 1
    expect(cheios).toBe(grau)
  })
})
