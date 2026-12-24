import { describe, expect, it } from 'vitest'
import { aneis, arcoDoNome, caminho, meioDe, R } from './formas'
import { vizinho } from './teclado'

describe('roda', () => {
  it.each([1, 2, 3, 5])('faz um anel por ponto com limite %i, do miolo à borda', limite => {
    const a = aneis(limite, 9)
    expect(a).toHaveLength(limite)
    expect(a[0]![0]).toBe(R.dentro)
    expect(a.at(-1)![1]).toBeCloseTo(R.fora, 0)
  })

  it('escreve ao contrário só os nomes de baixo', () => {
    const sentido = [0, 1, 2, 3, 4, 5].map(i => arcoDoNome(i, 308, 16).split(' 0 0 ')[1]![0])
    expect(sentido).toEqual(['1', '1', '0', '0', '1', '1'])
  })

  it('gira pelo caminho mais curto até o bico', () => {
    expect(caminho(0, 1, false)).toBe(0)
    expect(caminho(0, 2, false)).toBe(-60)
    expect(caminho(0, 4, false)).toBe(180)
    expect(caminho(0, 0, false)).toBe(60)
    for (const estreita of [false, true]) for (let i = 0; i < 6; i++) for (const de of [-300, 0, 120, 660]) {
      const falta = caminho(de, i, estreita)
      expect(Math.abs(falta)).toBeLessThanOrEqual(180)
      expect((((de + falta + meioDe(i)) % 360) + 360) % 360).toBe(estreita ? 180 : 90)
    }
  })

  it('anda pela roda com as setas e dá a volta', () => {
    expect(vizinho(5, 'ArrowRight')).toBe(0)
    expect(vizinho(0, 'ArrowUp')).toBe(5)
    expect(vizinho(2, 'a')).toBeNull()
  })
})
