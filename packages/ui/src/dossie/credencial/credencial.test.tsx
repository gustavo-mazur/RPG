import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Credencial } from './Credencial'
import { quadro } from './abertura'
import { ampliar, mover } from './enquadrar'

const dados = { nome: 'Ana', jogador: '', patente: '', esquadrao: '', motivacao: '', descricao: '', historia: '' }

describe('credencial', () => {
  it('limita o enquadramento à imagem e ao zoom', () => {
    expect(mover({ x: 5, y: 95 }, 20, -20)).toEqual({ x: 0, y: 100, zoom: 1 })
    expect(ampliar({ zoom: 3.9 }, 5).zoom).toBe(4)
    expect(ampliar({}, -1).zoom).toBe(1)
  })
  it('mostra recruta sem designação e nada de dados quando fechada', () => {
    const aberta = renderToStaticMarkup(<Credencial aberta dados={dados} nivel={1} />)
    expect(aberta).toContain('Recruta')
    expect(aberta).toContain('Sem designação')
    expect(aberta).not.toContain('<input')
    const fechada = renderToStaticMarkup(<Credencial aberta={false} dados={dados} nivel={1} />)
    expect(fechada).toContain('Abrir credencial de Ana')
    expect(fechada).not.toContain('Recruta')
  })
  it('em edição, todo campo tem rótulo', () => {
    const html = renderToStaticMarkup(<Credencial aberta editando dados={dados} nivel={1} />)
    const ids = [...html.matchAll(/<(?:input|textarea)[^>]*? id="([^"]+)"/g)].map(m => m[1])
    expect(ids).toHaveLength(7)
    for (const id of ids) expect(html).toContain(`for="${id}"`)
  })
})

describe('abertura', () => {
  it('destrava antes de a capa sair e só gira a capa com o fecho solto', () => {
    expect(quadro(0, true)).toMatchObject({ trinco: 0, lingueta: -0, giro: 0 })
    expect(quadro(.11, true)).toMatchObject({ trinco: 90, giro: 0 })
    expect(quadro(.2, true)).toMatchObject({ lingueta: -16, giro: 0 })
    expect(quadro(1, true).giro).toBe(1)
    expect(quadro(1, true).baque).toBeCloseTo(0)
  })
})
