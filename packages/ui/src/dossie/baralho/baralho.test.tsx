import { renderToStaticMarkup } from 'react-dom/server'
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
