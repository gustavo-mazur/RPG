import { describe, expect, it } from 'vitest'
import { recruta, vazia } from './fichas'
import { pendencias } from './pendencias'
import { avisosDaFicha, comoComeca, revisao } from './revisao'

describe('revisão', () => {
  it('traz as seis etapas, sem deixar pendência de fora', () => {
    const blocos = revisao(vazia())
    expect(blocos.map(b => b.etapa)).toEqual([1, 2, 3, 4, 5, 6])
    expect(blocos.flatMap(b => b.faltas).sort()).toEqual(pendencias(vazia()).map(p => p.texto).sort())
    expect(blocos[0].linhas![0]).toEqual({ rotulo: 'Nome', valor: 'Nada escolhido' })
    expect(revisao(recruta()).flatMap(b => b.faltas)).toEqual([])
  })
  it('separa o que está em uso do que está guardado', () => {
    const item = { ...recruta().items[0], id: 'a', name: 'Lança', equipped: true }
    const linhas = revisao({ ...recruta(), items: [item, { ...item, id: 'b', name: ' ', equipped: false }] })[5].linhas!
    expect(linhas.slice(0, 2).map(l => l.valor)).toEqual(['Lança', 'Sem nome'])
  })
  it('avisa sem repetir e diz com quanto começa', () => {
    const avisos = avisosDaFicha(recruta())
    expect(new Set(avisos).size).toBe(avisos.length)
    expect(comoComeca(vazia(), false)).toMatch(/^Você começa com \d+ PV, \d+ PE/)
    expect(comoComeca(vazia(), true)).toContain('volta ao jogo')
  })
})
