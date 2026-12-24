import { describe, expect, it } from 'vitest'
import { cheio, entrePontas, noCentro, recortar, recuar, traco, type Contorno } from './contorno'

/** Pontos em px para uma caixa de `l` × `a`. */
const medir = (c: Contorno, l: number, a: number) => c.map(p => [p.x.f * l + p.x.px, p.y.f * a + p.y.px] as const)
/** Distância de um ponto até a reta que passa por dois outros. */
const distancia = ([x, y]: readonly [number, number], [ax, ay]: readonly [number, number], [bx, by]: readonly [number, number]) =>
  Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / Math.hypot(bx - ax, by - ay)

const formas: [string, Contorno][] = [
  ['simples', recortar({ corte: 12 })],
  ['sem corte em cima', recortar({ corte: [0, 13], base: entrePontas(32, 3) })],
  ['com alça', recortar({ corte: 16, degrau: 5, topo: noCentro(64, -11), base: noCentro(60, 5) })],
  ['com lados salientes', recortar({ corte: 2, topo: entrePontas(11, -3), lados: entrePontas(11, -3), base: entrePontas(11, -3) })],
]

describe('contorno', () => {
  it('corta os quatro cantos', () => {
    expect(medir(recortar({ corte: 10 }), 100, 50)).toEqual([[10, 0], [90, 0], [100, 10], [100, 40], [90, 50], [10, 50], [0, 40], [0, 10]])
  })

  it.each(formas)('%s: o canto tem o mesmo tamanho em qualquer caixa', (_, c) => {
    const inclinados = (l: number, a: number) => medir(c, l, a).map((p, i, t) => {
      const q = t[(i + 1) % t.length], dx = q[0] - p[0], dy = q[1] - p[1]
      return dx && dy ? [dx, dy] : null
    })
    const pequeno = inclinados(180, 90), grande = inclinados(900, 400)
    pequeno.forEach((v, i) => v ? v.forEach((n, k) => expect(n).toBeCloseTo(grande[i]![k])) : expect(grande[i]).toBeNull())
  })

  it.each(formas)('%s: fica dentro da caixa e o traço tem espessura igual em toda a volta', (_, c) => {
    const fora = medir(c, 300, 120)
    for (const [x, y] of fora) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(300); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(120) }
    for (const d of [1.5, -6]) {
      const dentro = medir(recuar(c, d), 300, 120)
      expect(dentro).toHaveLength(fora.length)
      fora.forEach((p, i) => expect(distancia(dentro[i], p, fora[(i + 1) % fora.length])).toBeCloseTo(Math.abs(d)))
    }
  })

  it('recua para dentro com valor positivo', () => {
    expect(medir(recuar(recortar({ corte: 0 }), 4), 100, 50)).toEqual([[4, 4], [96, 4], [96, 46], [4, 46]])
  })

  it('recusa trecho inclinado que estica', () => {
    const m = (f: number, px: number) => ({ f, px })
    expect(() => recuar([{ x: m(0, 0), y: m(0, 0) }, { x: m(1, 0), y: m(0, 10) }, { x: m(0, 0), y: m(1, 0) }], 1)).toThrow('tamanho fixo')
  })

  it('escreve o clip-path', () => {
    const c = recortar({ corte: 0 })
    expect(cheio(c)).toBe('polygon(0px 0px,100% 0px,100% 100%,0px 100%)')
    expect(traco(c, 2)).toBe('polygon(evenodd,0px 0px,100% 0px,100% 100%,0px 100%,0px 0px,2px 2px,calc(100% - 2px) 2px,calc(100% - 2px) calc(100% - 2px),2px calc(100% - 2px),2px 2px)')
  })
})
