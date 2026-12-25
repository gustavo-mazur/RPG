import { emptySheet, prepareRoll } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { describe, expect, it } from 'vitest'
import { andamentoAtual, digitar, jogar, porNaMesa, prontos, recomecar, trocarDado } from './andamento'
import { comDados, formula, LIMITE, naMesa, NENHUM, quantosDados, rolagemFeita } from './livre'
import { dadosDoUso, defesaSemRolar, destinos, testeDoPedido } from './pedido'
import { sortear } from './sorteio'

const ficha = (m: Partial<Sheet> = {}): Sheet => ({
  ...emptySheet(), attributes: { ...emptySheet().attributes, forca: 2, destreza: 3 }, overloadAttribute: 'forca', pe: 5,
  skills: [{ id: 'luta', source: 'combat', grade: 2 }, { id: 'reflexos', source: 'defense', grade: 2 }], ...m,
})

describe('sorteio', () => {
  it('descarta o que favoreceria os números baixos', () => {
    // 2³² = 429496729 × 10 + 6: os seis últimos valores sobram em um d10.
    const saem = [2 ** 32 - 1, 2 ** 32 - 6, 2 ** 32 - 7]
    expect(sortear(10, () => saem.shift()!)).toBe(10)
    expect(saem).toEqual([])
  })
  it.each([4, 6, 8, 10, 12, 20])('d%i dá todas as faces, em quantidades parecidas', faces => {
    const vezes = Array<number>(faces).fill(0), n = 4000 * faces
    for (let i = 0; i < n; i++) vezes[sortear(faces) - 1]++
    // Seis desvios-padrão: falha à toa menos de uma vez em um milhão.
    for (const v of vezes) expect(Math.abs(v - 4000)).toBeLessThan(6 * Math.sqrt(4000))
  })
})

describe('rolagem livre', () => {
  it('escreve a fórmula do maior dado para o menor, com a soma', () => {
    let e = comDados(comDados(comDados(NENHUM, 6, 2), 20, 1), 8, 1)
    expect(formula(NENHUM)).toBe('')
    expect(formula({ ...e, soma: 2 })).toBe('1d20 + 1d8 + 2d6 + 2')
    expect(formula({ ...e, soma: -3 })).toBe('1d20 + 1d8 + 2d6 − 3')
    expect(naMesa(e)).toEqual([20, 8, 6, 6])
    e = { ...e, soma: 2 }
    expect(rolagemFeita(1, e, [11, 6, 4, 2])).toMatchObject({ total: 25, soma: 2 })
  })
  it('para no limite, somando todos os tipos', () => {
    const e = comDados(comDados(NENHUM, 20, 7), 4, 99)
    expect(quantosDados(e)).toBe(LIMITE)
    expect(e.quantos[4]).toBe(LIMITE - 7)
    expect(comDados(e, 6, 1)).toEqual(e)
    expect(comDados(e, 20, -1).quantos[20]).toBe(0)
  })
})

describe('andamento', () => {
  const s = ficha(), teste = { id: 'luta', initial: 'forca' }
  const ver = (a: ReturnType<typeof andamentoAtual>) => prepareRoll(s, teste, a.rolagem)

  it('digitado só vai para a mesa completo e dentro das faces', () => {
    expect(prontos([12, 3, 2, 7], [20, 4, 4, 6])).toBeNull()
    expect(prontos([12, null, 2, 5], [20, 4, 4, 6])).toBeNull()
    const vazio = andamentoAtual(teste, undefined), pedido = digitar(vazio, ver(vazio))
    expect(porNaMesa(pedido, ver(pedido))).toBe(pedido)
    const cheio = { ...pedido, digitando: { so: null, valores: [12, 3, 2, 5] } }, mesa = porNaMesa(cheio, ver(cheio))
    expect(mesa).toMatchObject({ digitando: null, vez: 1, rolagem: { physical: true, values: [12, 3, 2, 5] } })
    expect(ver(mesa).total).toBe(17)
  })
  it('rerrolar muda um dado, cobra Sobrecarga só no de atributo e conta a jogada', () => {
    const vazio = andamentoAtual(teste, undefined), a = jogar(vazio, ver(vazio), [12, 1, 2, 5], false)
    const b = trocarDado(a, ver(a), 1, 4)
    expect(b).toMatchObject({ vez: 2, rolagem: { values: [12, 4, 2, 5] } })
    expect(ver(b).overload).toBe(1)
    expect(ver(trocarDado(a, ver(a), 2, 4)).overload).toBe(0)
    expect(recomecar(b, ver(b)).rolagem).toMatchObject({ values: [], rerolls: 0 })
  })
})

describe('para onde cada pedido vai', () => {
  const com = (...ids: string[]) => ficha({ abilities: ids.map(id => ({ id })) })
  it('Ataque Poderoso leva a qualquer ataque, já marcado', () => {
    const [desarmado] = destinos(com('golpe-poderoso'), 'golpe-poderoso', 1)
    expect(desarmado.pedido).toEqual({ tipo: 'ataque', id: 'desarmado' })
    expect(desarmado.preparar!(andamentoAtual({ id: 'luta' }, undefined).rolagem).power).toBe('die')
  })
  it('Forçar Limites não é paga ao usar: leva aos testes do atributo de Sobrecarga', () => {
    const lista = destinos(com('forcar-limites'), 'forcar-limites', 0)
    expect(lista.map(d => d.nome)).toEqual(expect.arrayContaining(['Atacar desarmado', 'Luta', 'Atletismo']))
    expect(lista.map(d => d.nome)).not.toContain('Medicina')
    expect(destinos(ficha({ overloadAttribute: '' }), 'forcar-limites', 0)).toEqual([])
  })
  it('defender sem rolar é só de quem tem a habilidade (p. 29)', () => {
    expect(defesaSemRolar(ficha(), 'reflexos')).toBeNull()
    expect(defesaSemRolar(com('bloqueio-firme'), 'reflexos')).toBeNull()
    // Defesa 10 + 3 e a média de d4 e d6.
    expect(defesaSemRolar(com('esquiva-instintiva'), 'reflexos')?.efeito).toBe('Esquiva +5, Defesa 18')
    expect(defesaSemRolar({ ...com('esquiva-instintiva'), skills: [] }, 'reflexos')?.efeito).toContain('mestre')
  })
  it('o que não existe mais na ficha não abre', () => {
    expect(testeDoPedido(ficha(), { tipo: 'ataque', id: 'sumiu' })).toBeNull()
    expect(testeDoPedido(ficha(), { tipo: 'pericia', id: 'nenhuma' })).toBeNull()
    expect(dadosDoUso('primeiro-socorros', 0)).toEqual([6, 6])
    expect(dadosDoUso('primeiro-socorros', 1)).toEqual([])
  })
})
