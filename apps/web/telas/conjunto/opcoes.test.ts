import { emptySheet } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { expect, it } from 'vitest'
import { aVista, gruposDoChamado, LUGARES } from './opcoes'

const ficha = (m: Partial<Sheet> = {}): Sheet => ({
  ...emptySheet(), skills: [{ id: 'reflexos', source: 'defense', grade: 1 }, { id: 'luta', source: 'combat', grade: 2 }], ...m,
})
const nomes = (s: Sheet, grupo: string, busca = '') => aVista(gruposDoChamado(s).find(g => g.id === grupo)!, busca).itens.map(i => i.nome)

it('começa pelas perícias treinadas, da maior para a menor, e a busca alcança todas', () => {
  expect(nomes(ficha(), 'pericias')).toEqual(['Luta', 'Reflexos'])
  expect(nomes(ficha(), 'pericias', ' MEDic')).toEqual(['Medicina'])
  const pericias = gruposDoChamado(ficha()).find(g => g.id === 'pericias')!
  expect(aVista(pericias, '').sobram).toBe(pericias.itens.length - 2)
})
it('sem treino nenhum, mostra as primeiras e diz quantas faltam', () => {
  const { itens, sobram } = aVista(gruposDoChamado(ficha({ skills: [] }))[0], '')
  expect(itens).toHaveLength(LUGARES)
  expect(sobram).toBeGreaterThan(0)
})
it('o desarmado está sempre entre os ataques, e o grupo sem nada não aparece', () => {
  const grupos = gruposDoChamado(ficha())
  expect(grupos.map(g => g.id)).toEqual(['pericias', 'ataques', 'livre'])
  expect(aVista(grupos[1], '').itens).toEqual([{ id: 'desarmado', nome: 'Desarmado', pedido: { tipo: 'ataque', id: 'desarmado' } }])
  expect(aVista(grupos[2], '').itens[0].pedido).toEqual({ tipo: 'livre' })
})
