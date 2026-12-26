import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { NoConjunto } from './campanha'
import { AcoesDoTeste, NO_LUGAR, TRAVA, travaDoTeste } from './partes'
import type { Teste } from './useTeste'

const nada = () => {}
const chamado = (m: Partial<NoConjunto> = {}): NoConjunto => ({ pronto: false, ocupado: false, falha: '', voltar: nada, aprontar: nada, ...m, parado: !!m.pronto || !!m.ocupado })
const teste = (m: object) => ({ conjunta: null, rolando: false, rolou: false, digitando: null, digitados: false, andamento: { rolagem: { physical: false } },
  aprontar: nada, rolar: nada, digitar: nada, descartar: nada, pararDeDigitar: nada, usarDigitados: nada, ...m }) as unknown as Teste
/** Os três botões; entre parênteses, o que está desligado. */
const botoes = (m: object, pode = true) => {
  const html = renderToStaticMarkup(createElement(AcoesDoTeste, { t: teste(m), pode, confirmar: 'Confirmar', podeConfirmar: true, aoConfirmar: nada, aoFechar: nada }))
  return [...html.matchAll(/<button([^>]*)>(.*?)<\/button>/gs)].map(([, props, dentro]) => {
    const nome = dentro.replace(/<[^>]+>/g, '').trim()
    return /\sdisabled/.test(props) ? `(${nome})` : nome
  })
}

describe('os três botões no teste do chamado', () => {
  it('fora dele, tudo como sempre', () => {
    expect(botoes({})).toEqual(['Rolar', 'Digitar dados', 'Cancelar'])
    expect(botoes({ rolou: true })).toEqual(['Confirmar', 'Rolar de novo', 'Descartar'])
    expect(botoes({ digitando: { valores: [], so: null } })).toEqual(['(Pôr na mesa)', 'Voltar', 'Cancelar'])
  })
  it('"Pronto" no lugar de "Rolar", só para quem pode pagar', () => {
    expect(botoes({ conjunta: chamado() })).toEqual(['Pronto', 'Digitar dados', 'Cancelar'])
    expect(botoes({ conjunta: chamado() }, false)).toEqual(['(Pronto)', '(Digitar dados)', 'Cancelar'])
  })
  it('com dados já na mesa, o que cobra não fica no botão grande', () => {
    const t = { conjunta: chamado(), rolou: true, travado: true }
    expect(botoes(t)).toEqual(['Pronto', 'Confirmar', 'Descartar'])
    expect([travaDoTeste(teste(t)), travaDoTeste(teste({ ...t, conjunta: null }))]).toEqual([NO_LUGAR, TRAVA])
  })
  it('digitar a jogada leva a "Pronto"; digitar uma rerrolagem, à mesa', () => {
    const digitando = { valores: [1], so: null }
    expect(botoes({ conjunta: chamado(), digitados: true, digitando })[0]).toBe('Pronto')
    expect(botoes({ conjunta: chamado(), digitando })[0]).toBe('(Pronto)')
    expect(botoes({ conjunta: chamado(), digitados: true, digitando: { ...digitando, so: 0 } })[0]).toBe('Pôr na mesa')
  })
  it('pronto, só volta a preparar; com o envio no ar, nada responde', () => {
    expect(botoes({ conjunta: chamado({ pronto: true }) })).toEqual(['(Pronto)', 'Voltar a preparar', 'Fechar'])
    for (const pronto of [true, false]) expect(botoes({ conjunta: chamado({ pronto, ocupado: true }) })).toEqual(['(Pronto)', '(Voltar a preparar)', '(Fechar)'])
  })
})
