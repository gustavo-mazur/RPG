import { renderToStaticMarkup } from 'react-dom/server'
import { mudarCusto } from './logica'
import { describe, expect, it } from 'vitest'
import { CaixaDoBaralho } from './CaixaDoBaralho'
import { contagem, contar, guardadas, type CartaDoBaralho } from './logica'

const cartas: CartaDoBaralho[] = [
  { id: 'a', nome: 'Superação', naipe: 'espadas', custo: 1, naMao: true },
  { id: 'b', nome: 'Laço', naipe: 'copas', custo: 1, conhecida: false },
]

describe('baralho', () => {
  it('conta conhecidas e na mão', () => {
    expect(contar(cartas)).toEqual({ conhecidas: 1, naMao: 1 })
    expect([contagem(4), contagem(4, 2), guardadas(1), guardadas(3)]).toEqual(['4', '4 de 2', '1 carta guardada aqui.', '3 cartas guardadas aqui.'])
  })
  it('naipe não dominado esconde as cartas e escreve o motivo', () => {
    const html = renderToStaticMarkup(<CaixaDoBaralho cartas={cartas} dominados={['espadas']} motivo="M0 0" aoDominar={() => {}} />)
    expect(html).toContain('Superação')
    expect(html).not.toContain('Laço')
    expect(html).toContain('Você não domina este naipe.')
    expect(html).toContain('1 carta guardada aqui.')
    expect(html).toContain('Dominar Controle')
    expect(html).not.toContain('Dominar Ataque')
    expect(html).toContain('na mão')
  })
})

describe('custo nulo', () => {
  it('sai do vazio só para cima e não passa de zero', () => {
    expect([mudarCusto(null, 1), mudarCusto(null, -1), mudarCusto(0, -1), mudarCusto(3, 1)]).toEqual([0, null, 0, 4])
  })
  it('mostra "?" e a carta continua clicável para editar', () => {
    const html = renderToStaticMarkup(<CaixaDoBaralho cartas={[{ ...cartas[0], custo: null }]} dominados={['espadas']} motivo="M0 0" />)
    expect(html).toContain('<b>?</b>')
    expect(html).toContain('não pode ser usada')
    expect(html).not.toContain('aria-disabled="true"')
  })
})
