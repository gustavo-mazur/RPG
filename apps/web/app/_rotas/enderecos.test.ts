import { describe, expect, it } from 'vitest'
import { destinoInterno, enderecoAntigo, enderecoNovo, lerAntigo, traduzirAntigo, type Lugar } from './enderecos'
import { PUBLICAS, TROCADAS, type Tela } from './telas'

const segredo = 'Ab_9-'.repeat(8) + 'xyz'
const trocar = (...telas: Tela[]) =>
  Object.fromEntries(Object.keys(TROCADAS).map(tela => [tela, telas.includes(tela as Tela)])) as Record<Tela, boolean>
const todas = trocar(...Object.keys(TROCADAS) as Tela[])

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
    expect(traduzirAntigo(hash, todas)).toBe(novo)
    // Ida e volta: a tela não trocada devolve a pessoa ao mesmo link.
    expect(enderecoAntigo(lugar)).toBe('/' + hash)
  })

  it('só leva ao endereço novo a tela já trocada', () => {
    for (const [hash, { tela }] of casos) {
      const so = trocar(tela)
      expect(casos.filter(([outro]) => traduzirAntigo(outro, so)).map(([outro]) => outro)).toEqual([hash])
    }
    expect(casos.every(([hash]) => traduzirAntigo(hash, trocar()) === null)).toBe(true)
  })

  it('deixa com o site antigo o que não reconhece', () => {
    for (const hash of ['#', '#=', '#outra', '#ficha=', '#ficha=..', '#ficha=a/b', '#ficha=a?b', '#mestre=c-1', '#mestre=a/b/c',
      '#ler=', '#ler=a b', '#convite=//x', '#ficha=%2e%2e']) {
      if (hash === '#') expect(lerAntigo(hash)).toEqual({ tela: 'personagens' })
      else expect(traduzirAntigo(hash, todas), hash).toBeNull()
    }
  })

  it('o segredo nunca entra na parte do endereço que vai ao servidor', () => {
    for (const tela of ['ler', 'nova-senha'] as const) {
      for (const ir of [enderecoNovo, enderecoAntigo]) {
        const url = new URL(ir({ tela, segredo }), 'https://mesa.invalid')
        expect(url.pathname + url.search).not.toContain(segredo)
        expect(url.hash).toContain(segredo)
      }
    }
  })
})

describe('endereços novos', () => {
  it('ficha: aba, criação e etapa', () => {
    expect(enderecoNovo({ tela: 'ficha', id: 'f', aba: 'mochila' })).toBe('/ficha/f?aba=mochila')
    expect(enderecoNovo({ tela: 'ficha', id: 'f', etapa: 3 })).toBe('/ficha/f/criacao?etapa=3')
    expect(enderecoAntigo({ tela: 'ficha', id: 'f', aba: 'mochila' })).toBe('/#ficha=f')
  })
  it('a volta sobrevive à codificação', () => {
    const volta = '/ficha/f?aba=mochila&x=1'
    const url = new URL(enderecoNovo({ tela: 'entrar', volta }), 'https://mesa.invalid')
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

it('nenhuma tela que exige conta vai ao ar antes de Entrar', () => {
  const comConta = (Object.keys(TROCADAS) as Tela[]).filter(tela => TROCADAS[tela] && !PUBLICAS.includes(tela))
  expect(TROCADAS.entrar || !comConta.length, 'troque também `entrar`').toBe(true)
})
