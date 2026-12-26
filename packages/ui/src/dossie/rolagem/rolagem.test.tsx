import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AlvoDaRolagem, CaixaDaCampanha, ContextoDoConjunto, CustoDaRolagem, DadoDaRolagem, EscolhaDoConjunto, ProntosDaRolagem, RolagensDoDia, UltimasRolagens, type LinhaDoDia, type PessoaNaCaixa } from '.'
import { PlacaDoResultado } from './PlacaDoResultado'

const nada = () => {}

describe('painel de rolagem', () => {
  it('o valor calculado não tem menos nem mais', () => {
    expect(renderToStaticMarkup(<AlvoDaRolagem titulo="DT" valor={13} />)).not.toContain('<button')
    const solto = renderToStaticMarkup(<AlvoDaRolagem titulo="Defesa do alvo" valor={null} aoMudar={nada} />)
    expect(solto).toContain('Aumentar: Defesa do alvo')
    expect(solto).toContain('placeholder="?"')
  })
  it('a ficha só diz se conta depois de o dado parar', () => {
    const antes = renderToStaticMarkup(<DadoDaRolagem faces={6} origem="Perícia" valor={null} mantido />)
    expect(antes).not.toContain('Mantido')
    const depois = renderToStaticMarkup(<DadoDaRolagem faces={6} origem="Perícia" valor={5} mantido={false} aoTrocar={nada} aoRerrolar={nada} custoDeRerrolar="+1 Sobrecarga" />)
    expect(depois).toContain('aria-pressed="false"')
    expect(depois).toContain('Rerrolar o d6, Perícia, +1 Sobrecarga')
  })
  it('enquanto os dados correm há como pular e não há resultado', () => {
    const html = renderToStaticMarkup(<PlacaDoResultado resultado={null} rolando espera="" aoPular={nada} />)
    expect(html).toContain('Pular')
    expect(html).not.toContain('<strong')
  })
  it('a falta ganha do aviso de excesso, e o lugar da frase existe sempre', () => {
    const custo = (falta?: string, excesso = 0) => renderToStaticMarkup(<CustoDaRolagem total={2} pe={{ antes: 1, depois: null }} sobrecarga={{ antes: 3, depois: 4, excesso }} falta={falta} />)
    expect(custo('Falta 1 PE', 1)).not.toContain('acima do limite')
    expect(custo(undefined, 1)).toContain('Sobrecarga 1 acima do limite')
    expect(custo()).toContain('dv-rolagem-falta')
  })
  it('as últimas rolagens guardam o lugar das que faltam', () => {
    expect(renderToStaticMarkup(<UltimasRolagens itens={[{ id: 1, formula: '1d6', total: 4 }]} />).match(/<li/g)).toHaveLength(3)
  })
})

const LINHA: LinhaDoDia = {
  id: 'a', nome: 'Mestre', teste: 'Guarda · Ataque', hora: '21:43', cor: 'azul', conjunto: 'circuito', oculta: true, podeRevelar: true,
  grupos: [{ dados: [{ faces: 20, valor: 14, mantido: true }, { faces: 6, valor: 3, mantido: false }], total: 14 }],
}
describe('rolagens do dia', () => {
  const lista = (itens: LinhaDoDia[], mais = {}) => renderToStaticMarkup(<RolagensDoDia itens={itens} aoRevelar={nada} {...mais} />)
  it('a oculta diz isso em texto, e o botão diz qual teste revela', () => {
    const html = lista([LINHA])
    expect(html).toContain('Em segredo')
    expect(html).toContain('aria-label="Revelar: Guarda · Ataque"')
    expect(html).toContain('aria-label="d20: 14; d6: 3, fora"')
  })
  it('depois de revelada não há botão nem marca de segredo', () => {
    const html = lista([{ ...LINHA, oculta: false, revelada: true, podeRevelar: false }])
    expect(html).toContain('Revelada')
    expect(html).not.toContain('Em segredo')
    expect(html).not.toContain('<button')
  })
  it('enquanto uma é revelada, os outros botões esperam', () => {
    const html = lista([LINHA, { ...LINHA, id: 'b', teste: 'Outra' }], { ocupado: 'a' })
    expect(html.match(/disabled=""/g)).toHaveLength(2)
    expect(html).toContain('aria-label="Revelando: Guarda · Ataque"')
    expect(html).toContain('aria-label="Revelar: Outra"')
  })
  it('cada grupo tem o seu total, e o que falta mostra "?"', () => {
    const html = lista([{ ...LINHA, grupos: [...LINHA.grupos, { dados: LINHA.grupos[0].dados, total: null }] }])
    expect(html.match(/<strong>/g)).toHaveLength(2)
    expect(html).toContain('?</strong>')
    expect(html).toContain('Grupo </span>2')
  })
  it('vazia, mostra a frase e nenhuma lista', () => {
    const html = lista([], { vazio: 'Ninguém rolou hoje' })
    expect(html).toContain('Ninguém rolou hoje')
    expect(html).not.toContain('<ol')
  })
})

describe('caixa da campanha', () => {
  const ana: PessoaNaCaixa = { id: 'ana', vez: 1, dados: [{ faces: 20, valor: 9, mantido: true }], conjunto: 'circuito', nome: 'Ana', teste: 'Luta', total: 9 }
  const caixa = (pessoas: PessoaNaCaixa[], aviso?: string) => renderToStaticMarkup(<CaixaDaCampanha pessoas={pessoas} aviso={aviso} />)
  it('a etiqueta da oculta tem a marca, e a fala também diz', () => {
    expect(caixa([ana])).not.toContain('em segredo')
    const html = caixa([{ ...ana, oculta: true }])
    expect(html).toContain('aria-label="em segredo"')
    expect(html).toContain('Ana, Luta, em segredo: 9.')
  })
  it('o aviso é anunciado inteiro, não tem botão e só sai do meio quando há dados', () => {
    const frase = 'O mestre rolou em segredo...', html = caixa([], frase)
    expect(html).toContain(`<p role="status" class="dv-oculto">${frase}</p>`)
    expect(html).not.toContain('<button')
    expect(html).not.toContain('data-embaixo')
    expect(caixa([ana], frase)).toContain('data-embaixo')
    expect(caixa([ana])).not.toContain('dv-caixa-aviso')
  })
})

it('quem foi chamado aparece com o nome inteiro e a situação em texto, na ordem recebida', () => {
  const nome = 'Anastácia Cavalcanti de Albuquerque e Vasconcelos'
  const html = renderToStaticMarkup(<ProntosDaRolagem pessoas={[{ id: 'a', nome, cor: 'azul', pronto: true }, { id: 'b', nome: 'Bia', cor: 'verde', pronto: false }]} />)
  expect(html).toContain(`title="${nome}"`)
  expect(html.match(/Pronto|Preparando/g)).toEqual(['Pronto', 'Preparando'])
  expect(html.match(/data-pronto/g)).toHaveLength(1)
  expect(html).toContain('--cor:#4C93FF')
})

it('a escolha dos dados funciona fora do painel', () => {
  expect(renderToStaticMarkup(<ContextoDoConjunto value={{ conjunto: 'circuito', cor: 'azul', aoTrocar: nada, aoPintar: nada, usadas: ['verde'] }}><EscolhaDoConjunto /></ContextoDoConjunto>)).toContain('Verde, já é de outra pessoa')
})
