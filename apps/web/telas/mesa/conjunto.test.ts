import { expect, it } from 'vitest'
import type { RolagemEmConjunto, RolagemRecebida, Soltura } from '../../rede/rolagens'
import { chegou, NA_CAIXA, parou, pessoa, QUEDA, type NaCaixa } from '../jogar/amigos'
import { acabou, chegouChamado, daResposta, LIVRE, naBandeja, naLista, nomeDoTeste, PERICIAS, periciaPedida, resumo, SEM_CHAMADO } from './conjunto'
import { aVista, juntar, recebeu, type Linha } from './doDia'

const chamado = (id = 'c1', prontos: readonly boolean[] = [false, false, false]): RolagemEmConjunto => ({
  id, skill: 'luta', characters: prontos.map((ready, i) => ({ characterId: 'p' + i, name: 'P' + i, color: 'azul', ready })),
})
const rolagem = (quem: string, m: Partial<RolagemRecebida> = {}): RolagemRecebida => ({
  id: quem + ':1', characterId: quem, name: quem, color: 'azul', test: 'Luta', set: 'circuito', total: 17, only: null, hidden: false, age: 0, dice: [{ faces: 20, value: 17, kept: true }], ...m,
})
const soltura = (age = 0, rolls = [rolagem('ana'), rolagem('bia')]): Soltura => ({ id: 'c1', skill: 'luta', rolls, age })
const ids = (l: readonly Linha[]) => l.map(x => x.roll.id)
const naCaixa = (l: readonly NaCaixa[]) => l.map(x => x.rolagem.id)

it('o chamado aparece, muda com quem fica pronto e some com o nulo', () => {
  let a = chegouChamado(SEM_CHAMADO, chamado())
  a = chegouChamado(a, chamado('c1', [true, false, false]))
  expect(a.aberto?.characters[0].ready).toBe(true)
  expect(chegouChamado(a, null).aberto).toBeNull()
})
it('a resposta do envio só vale se o evento ainda não contou nada sobre ele', () => {
  expect(daResposta(SEM_CHAMADO, chamado()).aberto?.id).toBe('c1')
  const comPronto = chegouChamado(SEM_CHAMADO, chamado('c1', [true, false, false]))
  expect(daResposta(comPronto, chamado())).toBe(comPronto)
  expect(daResposta(chegouChamado(comPronto, null), chamado()).aberto).toBeNull()
})
it('o nulo da conexão que chega depois da resposta não esconde o chamado para sempre', () => {
  const a = chegouChamado(daResposta(SEM_CHAMADO, chamado()), null)
  expect(chegouChamado(a, chamado()).aberto?.id).toBe('c1')
})
it('o que foi solto ou cancelado não volta com um evento atrasado, e não leva o seguinte junto', () => {
  const a = acabou(chegouChamado(SEM_CHAMADO, chamado()), 'c1')
  expect(a.aberto).toBeNull()
  expect(chegouChamado(a, chamado('c1', [true, false, false])).aberto).toBeNull()
  const seguinte = chegouChamado(a, chamado('c2'))
  expect(acabou(seguinte, 'c1').aberto?.id).toBe('c2')
})

it('todos caem no mesmo instante, sem total até pararem', () => {
  const l = naBandeja([], soltura(), 5000)
  expect(naCaixa(l)).toEqual(['ana:1', 'bia:1'])
  expect(l.map(a => a.desde)).toEqual([5000, 5000])
  expect(l.map(pessoa).map(p => p.total)).toEqual([null, null])
})
it('a rolagem anterior de quem foi chamado dá lugar à nova', () => {
  expect(naCaixa(naBandeja(chegou([], rolagem('ana', { id: 'ana:0' }), 1000), soltura(), 5000))).toEqual(['ana:1', 'bia:1'])
})
it('a soltura repetida não cai de novo nem desfaz uma troca de dados', () => {
  let l: readonly NaCaixa[] = naBandeja([], soltura(), 5000)
  for (const a of l) l = parou(l, a.rolagem.characterId, pessoa(a).vez)
  l = chegou(l, rolagem('ana', { total: 9 }), 7000)
  const repetida = naBandeja(l, soltura(3000), 8000)
  expect(repetida).toEqual(l)
  expect(pessoa(repetida[0]).total).toBe(9)
})
it('a soltura antiga não traz dados vencidos nem tira os mais novos', () => {
  expect(naBandeja([], soltura(NA_CAIXA), 90_000)).toEqual([])
  const nova = chegou([], rolagem('ana', { id: 'ana:2' }), 7000)
  expect(naCaixa(naBandeja(nova, soltura(5000), 9000))).toEqual(['ana:2', 'bia:1'])
})
it('quem reconecta depois da queda vê os dados já parados', () => {
  expect(naBandeja([], soltura(QUEDA), 9000).every(a => a.parou && a.desde === 9000 - QUEDA)).toBe(true)
})

it('as linhas esperam os dados e não ficam duplas com a lista', () => {
  const l = naLista([], soltura(), 5000), caixa = naBandeja([], soltura(), 5000)
  expect(aVista(l, caixa)).toEqual([])
  expect(ids(aVista(l, caixa.map(a => ({ ...a, parou: true }))))).toHaveLength(2)
  const daApi = [{ kind: 'player', roll: rolagem('ana', { age: 100 }) }, { kind: 'player', roll: rolagem('bia', { age: 100 }) }] as const
  expect(ids(juntar(l, daApi, 4900, 5100)).sort()).toEqual(['ana:1', 'bia:1'])
})
it('a troca muda a linha no lugar, e a soltura repetida não a desfaz', () => {
  let l = recebeu(naLista([], soltura(), 5000), { kind: 'player', roll: rolagem('ana', { total: 9 }) }, 9000)
  l = naLista(l, soltura(60_000), 65_000)
  expect(l).toHaveLength(2)
  expect(l.find(x => x.roll.id === 'ana:1')).toMatchObject({ feitaEm: 5000, roll: { total: 9 } })
})
it('ao reconectar, a troca que está na lista vence a soltura repetida, qualquer que seja a ordem', () => {
  const daApi = [{ kind: 'player', roll: rolagem('ana', { total: 9, age: 60_000 }) }] as const, s = soltura(60_000, [rolagem('ana')])
  for (const l of [juntar(naLista([], s, 100_010), daApi, 100_000, 100_050), naLista(juntar([], daApi, 100_000, 100_005), s, 100_010)]) {
    expect(l).toHaveLength(1)
    expect(l[0].roll).toMatchObject({ total: 9 })
  }
})

it('o andamento diz quantos faltam e o que acontece com eles', () => {
  expect(resumo(chamado())).toEqual({ prontos: 0, frase: 'Ninguém está pronto ainda.' })
  expect(resumo(chamado('c1', [true, false, false]))).toEqual({ prontos: 1, frase: 'Prontos: 1 de 3. Soltar agora deixa 2 de fora.' })
  expect(resumo(chamado('c1', [true, true])).frase).toBe('Todos prontos. Os dados vão cair.')
})
it('a perícia vai pelo id, e a primeira opção deixa cada um escolher', () => {
  expect(PERICIAS[0]).toMatchObject({ id: LIVRE, nome: 'Livre: cada um escolhe' })
  expect(periciaPedida(LIVRE)).toBeNull()
  expect(periciaPedida('luta')).toBe('luta')
  expect([nomeDoTeste('luta'), nomeDoTeste(null), nomeDoTeste('extinta')]).toEqual(['Luta', 'Teste livre', 'extinta'])
})
