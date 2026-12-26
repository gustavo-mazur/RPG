import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ouvirRolagens } from './rolagens'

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
beforeEach(() => { Falsa.todas = []; vi.useFakeTimers(); vi.stubGlobal('EventSource', Falsa) })
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

it('volta a ouvir depois de um erro da API, cada vez mais espaçado, e para quando a tela fecha', () => {
  const abriu = vi.fn(), fechar = ouvirRolagens('c', { aoAbrir: abriu })
  // Uma queda comum é do navegador.
  Falsa.todas[0].cair(0)
  vi.advanceTimersByTime(120_000)
  expect(Falsa.todas).toHaveLength(1)
  Falsa.todas[0].cair(2)
  vi.advanceTimersByTime(5_000)
  expect(Falsa.todas).toHaveLength(2)
  Falsa.todas[1].cair(2)
  vi.advanceTimersByTime(5_000)
  expect(Falsa.todas).toHaveLength(2)
  vi.advanceTimersByTime(5_000)
  expect(Falsa.todas).toHaveLength(3)
  Falsa.todas[2].onopen!()
  expect(abriu).toHaveBeenCalledOnce()
  Falsa.todas[2].cair(2)
  fechar()
  vi.advanceTimersByTime(120_000)
  expect(Falsa.todas).toHaveLength(3)
})
