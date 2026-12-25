import { describe, expect, it } from 'vitest'
import { arrumar, enderecoValido, quando, soltar } from './logica'

const l = (id: string) => ({ id, criadoEm: '2026-12-23T23:05' })

describe('chaves de leitura', () => {
  it('escreve a data como na etiqueta', () => expect(quando('2026-12-23T23:05')).toBe('23/12, 23:05'))
  const ids = (v: ReturnType<typeof arrumar>) => v.map(x => x && (x.saindo ? `-${x.id}` : x.id))
  it('a chave revogada fica no gancho até cair, e ninguém muda de lugar', () => {
    const v = arrumar(arrumar([], [l('a'), l('b'), l('c')]), [l('a'), l('c')])
    expect(ids(v)).toEqual(['a', '-b', 'c', null])
    expect(ids(soltar(v, 'b'))).toEqual(['a', null, 'c', null])
  })
  it('duas revogadas em seguida guardam cada uma o seu gancho', () => {
    const um = arrumar(arrumar([], [l('a'), l('b'), l('c')]), [l('b'), l('c')])
    expect(ids(arrumar(um, [l('c')]))).toEqual(['-a', '-b', 'c', null])
  })
  it('a chave nova ocupa o primeiro gancho livre', () => {
    expect(ids(arrumar(arrumar([], [l('a'), l('b')]), [l('n'), l('a'), l('b')]))).toEqual(['a', 'b', 'n', null])
  })
  it('sem gancho livre, abre um no fim e depois o recolhe', () => {
    const cheio = [l('a'), l('b'), l('c'), l('d')]
    const v = arrumar(arrumar([], cheio), [l('n'), ...cheio])
    expect(ids(v)).toEqual(['a', 'b', 'c', 'd', 'n'])
    expect(soltar(v, 'n')).toHaveLength(4)
  })
  it('o endereço de link que não está ativo não aparece', () => {
    expect(enderecoValido([l('a')], { id: 'x', url: 'https://exemplo/#ler=1' })).toBeUndefined()
    expect(enderecoValido([l('x')], { id: 'x', url: 'u' })?.url).toBe('u')
  })
})
