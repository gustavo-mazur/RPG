import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Icone } from './Icone'
import { DESENHOS, type Desenho, type NomeIcone } from './geometria'

const nomes = Object.keys(DESENHOS) as NomeIcone[]

describe('ícones do dossiê', () => {
  it.each(nomes)('%s não tem coordenada inválida', nome => {
    for (const peca of DESENHOS[nome] as Desenho) expect(typeof peca === 'string' ? peca : peca.d).not.toMatch(/NaN|undefined|Infinity/)
  })

  it('é enfeite sem título e imagem com título', () => {
    expect(renderToStaticMarkup(<Icone nome="pv" />)).toContain('aria-hidden="true"')
    expect(renderToStaticMarkup(<Icone nome="pv" titulo="Pontos de Vida" />)).toContain('role="img" aria-label="Pontos de Vida"')
  })

  it('cada dado tem um contorno próprio', () => {
    // Largura da silhueta em cinco alturas: basta para separar os seis contornos.
    const perfil = (nome: NomeIcone) => {
      const faces = (DESENHOS[nome][0] as string).split('Z').filter(Boolean).map(f => [...f.matchAll(/([\d.-]+) ([\d.-]+)/g)].map(m => [+m[1], +m[2]]))
      return [3, 7, 12, 17, 21].map(y => {
        const xs = faces.flatMap(f => f.flatMap(([ax, ay], i) => {
          const [bx, by] = f[(i + 1) % f.length]
          return (ay - y) * (by - y) < 0 ? [ax + (bx - ax) * (y - ay) / (by - ay)] : []
        }))
        return xs.length ? Math.max(...xs) - Math.min(...xs) : 0
      })
    }
    const perfis = (['d4', 'd6', 'd8', 'd10', 'd12', 'd20'] as const).map(perfil)
    perfis.forEach((a, i) => perfis.slice(i + 1).forEach(b =>
      expect(Math.max(...a.map((v, k) => Math.abs(v - b[k])))).toBeGreaterThan(2)))
  })
})
