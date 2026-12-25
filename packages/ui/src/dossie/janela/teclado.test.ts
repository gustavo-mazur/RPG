import { expect, it } from 'vitest'
import { proximoDoTab } from './teclado'

it('o Tab dá a volta nas pontas e deixa o meio com o navegador', () => {
  const fila = ['a', 'b', 'c']
  expect(proximoDoTab(fila, 'c', false)).toBe('a')
  expect(proximoDoTab(fila, 'a', true)).toBe('c')
  expect(proximoDoTab(fila, 'b', false)).toBeNull()
  // Do título, que não está na fila, voltar vai para o fim.
  expect(proximoDoTab(fila, 'titulo', true)).toBe('c')
  expect(proximoDoTab([], 'a', false)).toBeNull()
})
