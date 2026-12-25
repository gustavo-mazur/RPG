import { applySection, calculate, emptySheet } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { describe, expect, it } from 'vitest'
import type { Mudanca } from './sessao'
import { ACAO_DE_MANTER, conciliar } from './versoes'

const ficha = (mudancas: Partial<Sheet> = {}): Sheet => ({ ...emptySheet(), name: 'Vento', pv: 5, pe: 1, round: 2, ...mudancas })
const mudanca = (m: Partial<Mudanca>): Mudanca => ({ path: '', revision: 1, operationId: 'x', ...m })

describe('conciliar as duas versões', () => {
  it('em jogo, leva saldos e textos, e deixa a rodada e as escolhas da criação como no servidor', () => {
    const servidor = ficha({ name: 'Outra', money: 10, round: 3, attributes: { ...ficha().attributes, forca: 2 } })
    const minha = ficha({ pv: 4, money: 25 })
    const c = conciliar(servidor, minha, true, [mudanca({ sheet: minha })])
    expect(c.resultado).toMatchObject({ name: 'Vento', pv: 4, money: 25, round: 3, attributes: { forca: 2 } })
    expect(c.trocados.sort()).toEqual(['money', 'name', 'pv'])
    expect(c.ficam.sort()).toEqual(['attributes', 'round'])
    expect(c.envios).toEqual([{ path: '/actions', sheet: c.resultado, action: ACAO_DE_MANTER }])
  })

  it('a edição de um painel que estava na fila vai como edição daquele painel', () => {
    const servidor = ficha({ name: 'Outra' })
    const minha = applySection(ficha(), 'attributes', ficha({ attributes: { ...ficha().attributes, forca: 3 } }))
    const c = conciliar(servidor, minha, true, [mudanca({ path: '/actions', sheet: minha, action: 'Atributos editados', section: 'attributes' })])
    expect(c.envios).toMatchObject([
      { sheet: { name: 'Vento', attributes: { forca: 1 } } },
      { section: 'attributes', sheet: { name: 'Vento', attributes: { forca: 3 } } },
    ])
    expect(c.envios[0]).not.toHaveProperty('section')
    // A Força a mais aumenta o Ser, e com ele os PE.
    expect(c.trocados.sort()).toEqual(['attributes', 'name', 'pe'])
    expect(c.ficam).toEqual([])
  })

  it('o painel que muda os máximos não conta o dano duas vezes', () => {
    const servidor = ficha({ name: 'Outra', attributes: { ...ficha().attributes, vigor: 3 } })
    const { maxPv } = calculate(servidor)
    const antes = { ...servidor, name: 'Vento', pv: maxPv }
    const minha = applySection(antes, 'attributes', { ...antes, attributes: { ...antes.attributes, vigor: 1 } })
    expect(minha.pv).toBeLessThan(maxPv)
    const c = conciliar(servidor, minha, true, [mudanca({ path: '/actions', sheet: minha, section: 'attributes' })])
    expect(c.resultado.pv).toBe(minha.pv)
    expect(c.ficam).toEqual([])
  })

  it('não pede saldo acima do máximo que o servidor aceita', () => {
    const c = conciliar(ficha({ pv: 1 }), ficha({ pv: 999 }), true, [])
    expect(c.resultado.pv).toBeLessThan(999)
    expect(c.ficam).toEqual(['pv'])
  })

  it('a ordem dos campos não conta como diferença', () => {
    const a = ficha(), b = { ...Object.fromEntries(Object.entries(a).reverse()) } as Sheet
    expect(conciliar(a, b, true, [])).toMatchObject({ trocados: [], ficam: [], envios: [] })
  })

  it('no rascunho, a ficha inteira vai como edição', () => {
    const minha = ficha({ round: 1 })
    expect(conciliar(ficha({ name: 'Outra' }), minha, false, [mudanca({ sheet: minha }), mudanca({ path: '/complete' })]).envios)
      .toEqual([{ path: '', sheet: minha }, { path: '/complete' }])
  })
})
