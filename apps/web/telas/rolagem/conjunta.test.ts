import { emptySheet, prepareRoll, toggleDie, type RollOptions, type RollState } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { describe, expect, it } from 'vitest'
import { andamentoAtual, cair, dadosNaMesa, digitar, jogadaPreparada, jogar, mesaDe, recomecar, SEM_QUEDA, seguirQueda, trocarDado, type Andamento } from './andamento'
import { comDados, comFeita, LIVRE, NENHUM } from './livre'

const s: Sheet = {
  ...emptySheet(), attributes: { ...emptySheet().attributes, forca: 2 }, overloadAttribute: 'forca', pe: 5,
  skills: [{ id: 'luta', source: 'combat', grade: 2 }], abilities: [{ id: 'golpe-poderoso' }],
}
const teste = { id: 'luta', initial: 'forca', attack: true }
const ver = (a: Andamento) => prepareRoll(s, teste, a.rolagem)
const com = (opts: RollOptions = {}, mais: Partial<RollState> = {}): Andamento => {
  const a = andamentoAtual(teste, undefined)
  return { ...a, rolagem: { ...a.rolagem, opts, ...mais } }
}
const preparar = (a: Andamento, valores: number[], fisicos = false) => jogadaPreparada(s, teste, a, ver(a), valores, fisicos)
const mantidos = (p: ReturnType<typeof preparar>) => p.dados.flatMap(d => d.mantido ? [d.valor] : [])

describe('ficar pronto', () => {
  it('conta pela regra, sem mexer no que está na mesa', () => {
    const a = com(), antes = structuredClone(a), p = preparar(a, [12, 3, 2, 5])
    expect(p.dados).toEqual([[20, 12, true], [4, 3, false], [4, 2, false], [6, 5, true]].map(([faces, valor, mantido]) => ({ faces, valor, mantido })))
    expect(p.total).toBe(17)
    expect(a).toEqual(antes)
  })
  it('segue as opções que mudam os dados mantidos', () => {
    const alem = preparar(com({ keepAttribute: true }), [12, 1, 2, 5])
    expect([mantidos(alem), alem.total]).toEqual([[12, 1, 5], 18])
    const maior = preparar(com({ boost: 1 }), [12, 6, 2, 5])
    expect([maior.dados[1], maior.total]).toEqual([{ faces: 6, valor: 6, mantido: true }, 18])
    const poderoso = preparar(com({}, { power: 'die' }), [12, 3, 4])
    expect([poderoso.dados.length, mantidos(poderoso), poderoso.total]).toEqual([3, [12, 4], 16])
  })
  it('esquece a escolha e as rerrolagens dos dados que estavam na mesa', () => {
    const velho = trocarDado(jogar(com(), ver(com()), [12, 1, 2, 5], false), ver(jogar(com(), ver(com()), [12, 1, 2, 5], false)), 1, 4)
    const p = preparar({ ...velho, rolagem: { ...velho.rolagem, locked: [0, 2] } }, [9, 1, 2, 6])
    expect([mantidos(p), p.total]).toEqual([[9, 6], 15])
    expect(ver(p.andamento).overload).toBe(0)
  })
  it('os dados digitados caem como físicos', () => {
    const a = digitar(com(), ver(com()))
    expect(preparar(a, [12, 3, 2, 5], true).andamento).toMatchObject({ digitando: null, rolagem: { physical: true, values: [12, 3, 2, 5] } })
  })
})

describe('quando todos caem', () => {
  const p = preparar(com(), [12, 3, 2, 5]), queda = { id: 'x', mesa: mesaDe(p.dados, p.total) }
  it('volta o que foi preparado, com o alvo de agora', () => {
    // Abrir o teste por uma habilidade marca a opção dela, mesmo com a pessoa pronta.
    const depois = com({}, { power: 'pe', target: 14 }), a = cair({ ...depois, vez: 7 }, p.andamento, queda)
    expect(a).toMatchObject({ vez: 8, conjunta: queda, rolagem: { power: 'none', target: 14, values: [12, 3, 2, 5] } })
    expect(mesaDe(dadosNaMesa(ver(a)), ver(a).total)).toBe(queda.mesa)
  })
  it('jogar, rerrolar ou descartar deixa de ser aquela queda', () => {
    const a = cair(com(), p.andamento, queda), r = ver(a)
    for (const b of [jogar(a, r, [1, 1, 1, 1], false), trocarDado(a, r, 1, 4), recomecar(a, r)]) expect(b.conjunta).toBeUndefined()
    expect(digitar(a, r, 1).conjunta).toBe(queda)
  })
  it('na livre, entra nas últimas rolagens', () => {
    const escolha = { ...comDados(NENHUM, 6, 2), soma: 1 }, l = comFeita({ ...LIVRE, vez: 2 }, escolha, [4, 5], queda)
    expect(l).toMatchObject({ vez: 3, escolha, feita: { id: 3, total: 10, conjunta: queda } })
    expect(l.ultimas).toEqual([l.feita])
    expect(comFeita(l, escolha, [1, 1]).feita?.conjunta).toBeUndefined()
  })
})

describe('o que os outros recebem depois da queda', () => {
  const p = preparar(com(), [12, 3, 2, 5]), conjunta = { id: 'x', mesa: mesaDe(p.dados, p.total) }
  const parada = { rolando: false, so: null }, id = () => 'nova'
  const manda = (q: typeof SEM_QUEDA, mesa: string) => q.enviada !== q.id + mesa
  it('não reenvia a queda, nem com outra rolagem feita antes no mesmo painel', () => {
    for (const antes of [SEM_QUEDA, { ...SEM_QUEDA, id: 'velha', enviada: 'velha[]' }]) {
      const q = seguirQueda(antes, { ...parada, conjunta }, id)
      expect(q.id).toBe('x')
      expect(manda(q, conjunta.mesa)).toBe(false)
    }
  })
  it('trocar o dado que conta usa o mesmo id', () => {
    const a = cair(com(), p.andamento, conjunta), trocado = { ...a, rolagem: { ...a.rolagem, locked: toggleDie(ver(a), 1) } }, r = ver(trocado)
    const q = seguirQueda(SEM_QUEDA, { ...parada, conjunta }, id)
    expect([q.id, r.total, manda(q, mesaDe(dadosNaMesa(r), r.total))]).toEqual(['x', 15, true])
  })
  it('a rerrolagem é uma queda nova, só daquele dado', () => {
    const q = seguirQueda(SEM_QUEDA, { ...parada, conjunta }, id)
    const nova = seguirQueda(q, { rolando: true, so: 1, conjunta: undefined }, id)
    expect(nova).toMatchObject({ id: 'nova', so: 1 })
    expect(seguirQueda(nova, { ...parada, conjunta: undefined }, () => 'outra').id).toBe('nova')
  })
})
