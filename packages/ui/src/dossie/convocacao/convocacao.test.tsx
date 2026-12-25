import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ALFABETO, limparCodigo } from './codigo'
import { Convocacao } from './Convocacao'
import { EntrarComCodigo } from './EntrarComCodigo'
import { aoAbrir, aoEntrar } from './movimento'

const nada = () => {}

describe('convocação', () => {
  it('limpa o código colado e recusa o que o servidor não sorteia', () => {
    expect(limparCodigo(' k7qm-2rxd ')).toEqual({ codigo: 'K7QM2RXD', recusados: [] })
    expect(limparCodigo('k7 0o1il').codigo).toBe('K7')
    expect(limparCodigo('K7QM2RXDABC').codigo).toHaveLength(8)
    expect(ALFABETO).toHaveLength(31)
  })
  it('vai de lacrada a aberta e de inteira a destacada', () => {
    expect([aoAbrir(0).carta, aoAbrir(0).aba]).toEqual([1, 0])
    expect(aoAbrir(1).carta).toBeCloseTo(0)
    expect(aoAbrir(1).aba).toBe(180)
    expect(aoEntrar(.45)).toMatchObject({ rasgado: true, sai: 0, desce: 0 })
    expect(aoEntrar(1)).toMatchObject({ sai: 1, desce: 1 })
  })
  it('lacrada só oferece abrir; aberta lê o código e as duas escolhas', () => {
    expect(renderToStaticMarkup(<Convocacao aberta={false} campanha="A" mestre="B" />)).toContain('aria-label="Abrir a convocação"')
    const aberta = renderToStaticMarkup(<Convocacao aberta campanha="O andar" mestre="Helena" codigo="K7QM2RXD" />)
    expect(aberta).toContain('Código do convite: K 7 Q M 2 R X D')
    expect(aberta).toContain('Recusar')
    expect(aberta).not.toContain('Abrir a convocação')
  })
  it('o mestre não recusa o próprio convite: volta', () => {
    const mestre = renderToStaticMarkup(<Convocacao aberta situacao="mestre" campanha="A" mestre="B" codigo="K7QM2RXD" />)
    expect(mestre).toContain('Voltar')
    expect(mestre).not.toContain('Recusar')
  })
  it('o código é um campo só, com nome', () => {
    const html = renderToStaticMarkup(<EntrarComCodigo valor="K7Q" aoMudar={nada} />)
    expect(html.match(/<input/g)).toHaveLength(1)
    expect(html).toContain('aria-label="Código do convite, 8 letras ou números"')
  })
})
