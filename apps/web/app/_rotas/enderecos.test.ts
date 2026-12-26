import { describe, expect, it } from 'vitest'
import { destinoInterno, endereco, lerAntigo, traduzirAntigo, type Lugar } from './enderecos'

const segredo = 'Ab_9-'.repeat(8) + 'xyz'
const casos: [string, Lugar, string][] = [
  ['', { tela: 'personagens' }, '/personagens'],
  ['#campanhas', { tela: 'campanhas' }, '/campanhas'],
  ['#campanha=c-1', { tela: 'campanha', id: 'c-1' }, '/campanhas/c-1'],
  ['#mestre=c-1/f-2', { tela: 'mestre', campanha: 'c-1', ficha: 'f-2' }, '/campanhas/c-1/ficha/f-2'],
  ['#convite=AB23CD45', { tela: 'convite', codigo: 'AB23CD45' }, '/convite/AB23CD45'],
  ['#ficha=f-2', { tela: 'ficha', id: 'f-2' }, '/ficha/f-2'],
  ['#ler=' + segredo, { tela: 'ler', segredo }, '/ler#' + segredo],
  ['#reset=' + segredo, { tela: 'nova-senha', segredo }, '/nova-senha#' + segredo],
]

describe('links antigos', () => {
  it.each(casos)('%s', (hash, lugar, novo) => {
    expect(lerAntigo(hash)).toEqual(lugar)
    expect(traduzirAntigo(hash)).toBe(novo)
  })

  it('leva a Personagens o que não reconhece', () => {
    for (const hash of ['#', '#=', '#outra', '#ficha=', '#ficha=..', '#ficha=a/b', '#ficha=a?b', '#mestre=c-1', '#mestre=a/b/c',
      '#ler=', '#ler=a b', '#convite=//x', '#ficha=%2e%2e']) {
      expect(traduzirAntigo(hash), hash).toBe('/personagens')
    }
  })

  it('o segredo nunca entra na parte do endereço que vai ao servidor', () => {
    for (const tela of ['ler', 'nova-senha'] as const) {
      const url = new URL(endereco({ tela, segredo }), 'https://mesa.invalid')
      expect(url.pathname + url.search).not.toContain(segredo)
      expect(url.hash).toContain(segredo)
    }
  })
})

describe('endereços', () => {
  it('ficha: aba, criação e etapa', () => {
    expect(endereco({ tela: 'ficha', id: 'f', aba: 'mochila' })).toBe('/ficha/f?aba=mochila')
    expect(endereco({ tela: 'ficha', id: 'f', etapa: 3 })).toBe('/ficha/f/criacao?etapa=3')
  })
  it('a mesa de rolagens fica dentro da campanha', () => {
    expect(endereco({ tela: 'rolagens', id: 'c-1' })).toBe('/campanhas/c-1/rolagens')
  })
  it('a volta sobrevive à codificação', () => {
    const volta = '/ficha/f?aba=mochila&x=1'
    const url = new URL(endereco({ tela: 'entrar', volta }), 'https://mesa.invalid')
    expect(url.searchParams.get('volta')).toBe(volta)
  })
})

describe('destino depois de entrar', () => {
  it.each(['/personagens', '/ficha/f?aba=mochila', '/convite/AB23', '/'])('aceita %s', valor => {
    expect(destinoInterno(valor)).toBe(valor)
  })
  it.each([null, '', 'https://mau.example', '//mau.example', '/\\mau.example', '\\\\mau.example', '/\t/mau.example', '/.//mau.example',
    '/x/..//mau.example', 'javascript:alert(1)', 'personagens', '/entrar', '/entrar?volta=/entrar', '/api/auth/me', '/x/../api/auth/me'])('recusa %j', valor => {
    expect(destinoInterno(valor)).toBeNull()
  })
})
