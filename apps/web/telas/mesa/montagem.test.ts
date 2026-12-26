import { expect, it } from 'vitest'
import { NENHUM } from '../rolagem/livre'
import { contaDaMontagem, limpa, prontaParaEnviar, reenvio, VAZIA, type Montagem } from './montagem'

const montagem: Montagem = { escolha: { quantos: { ...NENHUM.quantos, 20: 1, 6: 2 }, soma: -2 }, nome: ' Guarda · Ataque ', repetir: 3 }

it('cada repetição tem os seus dados e o seu total', () => {
  let n = 0
  const r = prontaParaEnviar(montagem, { id: 'a-1', set: 'circuito', hidden: true }, faces => faces.map(() => ++n))
  expect(r).toMatchObject({ id: 'a-1', test: 'Guarda · Ataque', set: 'circuito', hidden: true })
  expect(r.groups.map(g => g.total)).toEqual([4, 13, 22])
  expect(r.groups[1].dice).toEqual([{ faces: 20, value: 4, kept: true }, { faces: 6, value: 5, kept: true }, { faces: 6, value: 6, kept: true }])
})
it('os dados sorteados cabem nas faces', () => {
  const r = prontaParaEnviar({ ...montagem, repetir: 6 }, { id: 'a', set: 'circuito', hidden: false })
  expect(r.groups).toHaveLength(6)
  for (const d of r.groups.flatMap(g => g.dice)) { expect(d.value).toBeGreaterThanOrEqual(1); expect(d.value).toBeLessThanOrEqual(d.faces) }
})
it('sem nome vira "Rolagem livre"', () => {
  expect(prontaParaEnviar({ ...montagem, nome: '  ' }, { id: 'a', set: 'circuito', hidden: false }).test).toBe('Rolagem livre')
})
it('escreve a conta e as vezes', () => {
  expect(contaDaMontagem(montagem)).toBe('1d20 + 2d6 − 2, 3 vezes')
  expect(contaDaMontagem({ ...montagem, repetir: 1 })).toBe('1d20 + 2d6 − 2')
  expect(contaDaMontagem(VAZIA)).toBe('Nenhum dado')
})
it('sabe quando não há o que limpar', () => {
  expect(limpa(VAZIA)).toBe(true)
  expect(limpa({ ...VAZIA, nome: 'x' })).toBe(false)
  expect(limpa({ ...VAZIA, repetir: 2 })).toBe(false)
  expect(limpa(montagem)).toBe(false)
})
it('a que falhou no envio sai igual na nova tentativa, para não jogar duas vezes', () => {
  const rolagem = prontaParaEnviar(montagem, { id: 'a', set: 'circuito', hidden: true }), presa = { montagem, rolagem }
  expect(reenvio(presa, montagem, 'circuito', true)).toBe(rolagem)
  expect(reenvio(presa, { ...montagem }, 'circuito', true)).toBeNull()
  expect(reenvio(presa, montagem, 'circuito', false)).toBeNull()
  expect(reenvio(presa, montagem, 'astrolabio', true)).toBeNull()
  expect(reenvio(null, montagem, 'circuito', true)).toBeNull()
})
