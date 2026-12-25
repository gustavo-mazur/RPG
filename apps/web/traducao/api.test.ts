import { describe, expect, it } from 'vitest'
import type { Vital } from '../app/client'
import type { Nota } from '../rede/anotacoes'
import type { PersonagemDaLista } from '../rede/personagens'
import { areas, areasDoMestre, notaDoJogador, notaDoMestre, notaFixada, notas } from './anotacoes'
import { cartoesDoMestre, convocacao, fichasParaLevar, jogadores, pastas } from './campanhas'
import { completa, rascunho } from './fichas'
import { recibo } from './mochila'
import { arquivo, chaves } from './personagens'

const base = { version: '1', revision: 1, updatedAt: '2026-12-24T12:00:00Z' }
const basica = (id: string, mine = false, portrait: string | null = null) => ({ id, name: id, player: 'Ana', portrait, mine })

it('separa fichas em jogo e rascunhos', () => {
  const lista: PersonagemDaLista[] = [
    { ...base, id: 'j', name: 'Jade', active: true, sheet: completa(), portrait: 'v 1', step: 7, campaign: { id: 'c', name: 'Turno' } },
    { ...base, id: 'r', name: '', active: false, sheet: rascunho(), portrait: null, step: 3, campaign: null },
  ]
  const a = arquivo(lista)
  expect(a.personagens).toEqual([{
    id: 'j', nome: 'Jade', patente: 'Sargento', nivel: 1, esquadrao: undefined, campanha: 'Turno', limiteAspecto: 2,
    foto: { src: '/api/characters/j/portrait/thumb?v=v%201', alt: 'Retrato de Jade' },
    aspectos: { combate: 1, defesa: 2, adaptacao: 2, manipulacao: 0, criacao: 0, introspeccao: 0 },
    pv: { valor: 9, maximo: 17 }, pe: { valor: 3, maximo: 6 }, sobrecarga: { valor: 2, maximo: 3 },
  }])
  expect(a.rascunhos).toEqual([{ id: 'r', nome: '', etapa: 3, campanha: undefined }])
  expect(a.etapas).toHaveLength(7)
  expect(chaves([{ id: 'l', createdAt: base.updatedAt }])).toEqual([{ id: 'l', criadoEm: base.updatedAt }])
})

describe('Campanhas', () => {
  it('dá ao mestre e ao jogador a pasta de cada um', () => {
    const [mestre, jogador, sozinho] = pastas([
      { id: 'm', name: 'Turno', role: 'master', masterName: 'Eu', characters: [basica('a')] },
      { id: 'j', name: 'Andar', role: 'player', masterName: 'Helena', characters: [basica('b'), basica('c', true, 'v'), basica('d', true)] },
      { id: 's', name: 'Só', role: 'player', masterName: 'Helena', characters: [] },
    ])
    expect(mestre).toMatchObject({ tipo: 'mestre', personagens: [{ id: 'a', foto: null }] })
    expect(jogador).toMatchObject({ tipo: 'jogador', mestre: 'Helena', eu: { id: 'c' }, colegas: [{ id: 'b' }], outrasMinhas: [{ id: 'd' }] })
    expect(sozinho).toMatchObject({ eu: null, colegas: [] })
  })
  it('traduz o convite', () => {
    const convite = { id: 'c', name: 'Turno', masterName: 'Helena', role: null }
    expect(convocacao(convite, 'ABCD2345')).toEqual({ campanha: 'Turno', mestre: 'Helena', codigo: 'ABCD2345', situacao: 'pronta' })
    expect(convocacao({ ...convite, role: 'master' }, '').situacao).toBe('mestre')
    expect(convocacao({ ...convite, role: 'player' }, '').situacao).toBe('entrou')
  })
  it('oferece as fichas que ainda não estão na campanha', () => {
    const ficha = (id: string, active: boolean, campaign: PersonagemDaLista['campaign']): PersonagemDaLista =>
      ({ ...base, id, name: '', active, sheet: active ? completa() : rascunho(), portrait: null, step: 1, campaign })
    expect(fichasParaLevar([ficha('a', true, null), ficha('b', false, null), ficha('c', true, { id: 'c', name: 'Turno' }), ficha('d', true, { id: 'x', name: 'Andar' })], 'c'))
      .toEqual([
        { id: 'a', nome: 'Jade', frase: 'Em jogo', indisponivel: undefined },
        { id: 'b', nome: 'Novo personagem', frase: 'Rascunho', indisponivel: undefined },
        { id: 'd', nome: 'Jade', frase: 'Andar', indisponivel: 'em outra campanha' },
      ])
  })
  it('monta o painel do mestre, com quem ainda não levou ficha', () => {
    const vital = (id: string, mais: Partial<Vital> = {}): Vital => ({
      ...basica(id), active: true, pv: 0, maxPv: 17, pe: 1, maxPe: 6, overload: 0, maxOverload: 5, defense: 12, conditions: ['Tonto', 'Tonto', ''], memberId: 'ana', ...mais,
    })
    const painel = { members: [{ id: 'ana', name: 'Ana' }, { id: 'bia', name: 'Bia' }], characters: [vital('x'), vital('y', { active: false })] }
    const [emJogo, emCriacao, semFicha] = cartoesDoMestre(painel)
    expect(emJogo).toMatchObject({ id: 'x', props: { situacao: 'em-jogo', pv: { valor: 0, maximo: 17 }, condicoes: ['Tonto', 'Sem nome'], critica: true } })
    expect(emCriacao).toEqual({ id: 'y', props: { situacao: 'em-criacao', nome: 'y', jogador: 'Ana', foto: null } })
    expect(semFicha).toEqual({ id: 'bia', props: { situacao: 'sem-ficha', jogador: 'Bia' } })
    expect(cartoesDoMestre({ ...painel, characters: [vital('x', { pv: 1 })] })[0].props).toMatchObject({ critica: false })
    expect(jogadores(painel)).toEqual([{ id: 'ana', nome: 'Ana', fichas: 2 }, { id: 'bia', nome: 'Bia', fichas: 0 }])
  })
})

describe('Anotações', () => {
  const nota: Nota = { id: 'n', title: 'Título', body: 'Texto', pinned: true, areaId: 'a', aboutId: 'p', revision: 1, createdAt: '2026-12-24T12:00:00Z', updatedAt: '' }
  it('reconhece as cinco áreas iniciais', () => {
    expect(areas(['Sessões', 'Pessoas', 'Lugares', 'Pistas', 'pendencias', 'Receitas'].map(name => ({ id: name, name }))).map(a => a.icone))
      .toEqual(['sessoes', 'pessoas', 'lugares', 'pistas', 'pendencias', 'pasta'])
    expect(areasDoMestre([{ id: 'p', name: '' }])).toEqual([{ id: 'p', nome: 'Novo personagem', icone: 'pessoas' }])
  })
  it('leva a nota e traz só o que mudou de lugar', () => {
    expect(notas([nota])[0]).toEqual({ id: 'n', areaId: 'a', titulo: 'Título', texto: 'Texto', fixada: true, quando: '24/12/2026' })
    expect(notas([nota], 'mestre')[0].areaId).toBe('p')
    expect(notas([{ ...nota, createdAt: '' }])[0].quando).toBeUndefined()
    expect(notaDoJogador(nota, { texto: '' })).toEqual({ title: 'Título', body: '' })
    expect(notaDoJogador(nota, { areaId: null })).toEqual({ title: 'Título', body: 'Texto', areaId: null })
    expect(notaDoMestre(nota, { areaId: 'q' })).toEqual({ title: 'Título', body: 'Texto', aboutId: 'q' })
    expect(notaFixada(nota, false)).toEqual({ title: 'Título', body: 'Texto', pinned: false })
  })
})

it('o recibo soma o extrato inteiro', () => {
  const linha = { createdAt: base.updatedAt, undoes: null, undone: false }
  const extrato = {
    initial: 10, balance: 12.5, entries: [
      { ...linha, id: '3', action: 'Desfeita · Saída de 5 · Café', amount: 5, balance: 12.5, undoes: '2' },
      { ...linha, id: '2', action: 'Saída de 5 · Café', amount: -5, balance: 7.5, undone: true },
      { ...linha, id: '1', action: 'Entrada de 2,5', amount: 2.5, balance: 12.5 },
    ],
  }
  const r = recibo(extrato)
  expect(r.map(l => l.motivo)).toEqual(['Desfeita · Saída de 5 · Café', 'Café (desfeito)', 'Entrada de 2,5', 'Saldo inicial'])
  expect(r.map(l => l.antes)).toEqual([7.5, 12.5, 10, undefined])
  expect(r.reduce((n, l) => n + l.valor, 0)).toBe(extrato.balance)
  expect(recibo({ initial: 0, balance: 0, entries: [] })).toEqual([])
})
