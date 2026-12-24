import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Rolete } from '../pecas/Rolete'
import { Condicao } from './Condicao'
import { Ataque } from './Golpe'
import { Habilidade } from './Habilidade'

const nada = () => {}

describe('Rolete', () => {
  it('completa com zeros e aceita negativo', () => {
    expect(renderToStaticMarkup(<Rolete valor={7} casas={2} />).replace(/<[^>]+>/g, '')).toBe('07')
    expect(renderToStaticMarkup(<Rolete valor={-3} casas={2} />).replace(/<[^>]+>/g, '')).toBe('−03')
  })
})
describe('Ataque', () => {
  it('só mostra o resultado de quem está escolhido', () => {
    expect(renderToStaticMarkup(<Ataque nome="Faca" icone={null} resultado={17} aoEscolher={nada} />)).toContain('aria-pressed="false" aria-label="Faca"')
    expect(renderToStaticMarkup(<Ataque nome="Faca" icone={null} escolhido resultado={17} aoEscolher={nada} />)).toContain('aria-label="Faca, resultado 17"')
  })
})
describe('Condição', () => {
  it('a última rodada se distingue, e a encerrada não oferece remover', () => {
    expect(renderToStaticMarkup(<Condicao nome="Tonto" rodadas={2} />)).not.toContain('data-ultima')
    expect(renderToStaticMarkup(<Condicao nome="Tonto" rodadas={1} />)).toContain('data-ultima')
    const fim = renderToStaticMarkup(<Condicao nome="Tonto" prazo="1 rodada" rodadas={1} encerrada aoRemover={nada} />)
    expect(fim).toContain('Encerrada')
    expect(fim).not.toMatch(/data-ultima|Remover|1 rodada/)
  })
})
describe('Habilidade', () => {
  const base = { nome: 'Guardião', aspecto: 'defesa', custo: '1 PE', children: 'Texto', acao: { nome: 'Usar', aoAcionar: nada } } as const
  it('usada fura a folha e desliga o botão', () => {
    const s = renderToStaticMarkup(<Habilidade {...base} usada />)
    expect(s).toContain('Usada neste turno')
    expect(s).toMatch(/<button[^>]*disabled=""/)
  })
  it('sem ação não há botão', () => { expect(renderToStaticMarkup(<Habilidade {...base} acao={undefined} />)).not.toContain('<button') })
  it('o impedimento aparece escrito e desliga', () => {
    const s = renderToStaticMarkup(<Habilidade {...base} impedimento="Falta 1 PE" />)
    expect(s).toContain('Falta 1 PE')
    expect(s).toMatch(/<button[^>]*disabled=""/)
  })
})
