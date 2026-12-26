import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { idDaRolagem, ouvirRolagens } from './rolagens'

class Falsa extends EventTarget {
  static CLOSED = 2
  static todas: Falsa[] = []
  readyState = 1
  onopen?: () => void
  onerror?: () => void
  constructor() { super(); Falsa.todas.push(this) }
  close() { this.readyState = 2 }
  cair(estado: number) { this.readyState = estado; this.onerror?.() }
}
let status: number, pedidos: number
const pagina = Object.assign(new EventTarget(), { hidden: false })
beforeEach(() => {
  Falsa.todas = []; status = 200; pedidos = 0; pagina.hidden = false
  vi.useFakeTimers(); vi.stubGlobal('EventSource', Falsa); vi.stubGlobal('document', pagina)
  vi.stubGlobal('fetch', async () => { pedidos++; return new Response('{}', { status }) })
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })
const passar = (ms: number) => vi.advanceTimersByTimeAsync(ms)

it('volta a ouvir depois de um erro da API, cada vez mais espaçado, e para quando a tela fecha', async () => {
  const abriu = vi.fn(), caiu = vi.fn(), fechar = ouvirRolagens('c', { aoAbrir: abriu, aoCair: caiu })
  // Uma queda comum é do navegador.
  Falsa.todas[0].cair(0)
  await passar(120_000)
  expect(Falsa.todas).toHaveLength(1)
  expect(caiu).toHaveBeenCalledOnce()
  status = 502
  Falsa.todas[0].cair(2)
  await passar(5_000)
  expect([pedidos, Falsa.todas.length]).toEqual([1, 1])
  status = 200
  await passar(9_900)
  expect(pedidos).toBe(1)
  await passar(200)
  expect([pedidos, Falsa.todas.length]).toEqual([2, 2])
  Falsa.todas[1].onopen!()
  expect(abriu).toHaveBeenCalledOnce()
  Falsa.todas[1].cair(2)
  fechar()
  await passar(120_000)
  expect([pedidos, Falsa.todas.length]).toEqual([2, 2])
})
it('desiste de vez quando a pessoa não participa mais', async () => {
  ouvirRolagens('c', {})
  status = 404
  Falsa.todas[0].cair(2)
  await passar(86_400_000)
  expect([pedidos, Falsa.todas.length]).toEqual([1, 1])
})
it('com a aba escondida não gasta pedidos, e volta quando ela aparece', async () => {
  ouvirRolagens('c', {})
  pagina.hidden = true
  Falsa.todas[0].cair(2)
  await passar(86_400_000)
  expect(pedidos).toBe(0)
  pagina.hidden = false
  pagina.dispatchEvent(new Event('visibilitychange'))
  await passar(0)
  expect(Falsa.todas).toHaveLength(2)
})
it('quem cedeu o lugar a outra aba só volta quando a pessoa volta a ela', async () => {
  const caiu = vi.fn()
  ouvirRolagens('c', { aoCair: caiu })
  Falsa.todas[0].dispatchEvent(new Event('replaced'))
  await passar(86_400_000)
  expect([pedidos, Falsa.todas.length, Falsa.todas[0].readyState, caiu.mock.calls.length]).toEqual([0, 1, 2, 1])
  pagina.dispatchEvent(new Event('visibilitychange'))
  await passar(0)
  expect(Falsa.todas).toHaveLength(2)
})
it('o identificador não tem ordem, e serve em um endereço', () => {
  const ids = Array.from({ length: 200 }, idDaRolagem)
  expect(new Set(ids).size).toBe(200)
  for (const id of ids) expect(id).toMatch(/^\w{3,30}$/)
})
