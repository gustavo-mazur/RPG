import { advanceRound, emptySheet } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { describe, expect, it, vi } from 'vitest'
import { criarAcoes } from './acoes'

/** Uma sessão que aceita uma ação por vez, como a de verdade. */
function montar(mudanca: Partial<Sheet> = {}) {
  let ficha: Sheet = { ...emptySheet(), pv: 5, pe: 2, ...mudanca }, ocupada = false, cai = false
  const feitas: string[] = [], avisos: string[] = []
  let soltar = () => {}
  const relogio: (() => void)[] = []
  const sessao = {
    estado: () => ({ ficha, ocupada }),
    agir(nova: Sheet, acao: string) {
      if (ocupada) return { aceito: false, mensagem: 'ocupada' }
      ficha = nova; ocupada = true; feitas.push(acao)
      return { aceito: true }
    },
    esvaziar: () => new Promise<boolean>(pronto => { soltar = () => { if (!cai) ocupada = false; pronto(!cai) } }),
  } as unknown as Parameters<typeof criarAcoes>[0]
  const acoes = criarAcoes(sessao, t => { if (t) avisos.push(t) }, (_, fazer) => { relogio.push(fazer); return () => { relogio.splice(relogio.indexOf(fazer), 1) } })
  return {
    acoes, feitas, avisos, ficha: () => ficha, visto: () => acoes.ver(ficha), derrubar: () => { cai = true },
    tocar: () => relogio.splice(0).forEach(f => f()), salvou: async () => { soltar(); await vi.waitFor(() => {}) ; for (let i = 0; i < 10; i++) await Promise.resolve() },
  }
}

describe('ações da aba Jogar', () => {
  it('vários toques aparecem na hora e viram uma ação só', () => {
    const m = montar()
    m.acoes.somar('pv', -1); m.acoes.somar('pv', -1); m.acoes.somar('pe', -1)
    expect(m.visto()).toMatchObject({ pv: 3, pe: 1 })
    expect(m.feitas).toEqual([])
    m.tocar()
    expect(m.feitas).toEqual(['PV −2 · PE −1'])
    expect(m.ficha()).toMatchObject({ pv: 3, pe: 1 })
  })
  it('para no zero e no máximo, e ida e volta não grava nada', () => {
    const m = montar({ pv: 9, pe: 0 })
    m.acoes.somar('pe', -1); m.acoes.somar('pv', 1)
    expect(m.visto()).toMatchObject({ pv: 9, pe: 0 })
    m.acoes.somar('overload', 1); m.acoes.somar('overload', -1)
    m.tocar()
    expect(m.feitas).toEqual([])
  })
  it('a ação seguinte espera a anterior ser gravada, sem se perder', async () => {
    const m = montar()
    m.acoes.somar('pv', -1)
    m.acoes.fazer('Nova rodada', advanceRound)
    m.acoes.fazer('Nova rodada', advanceRound)
    expect(m.feitas).toEqual(['PV −1'])
    expect(m.visto()).toMatchObject({ pv: 4, round: 3 })
    await m.salvou(); await m.salvou()
    expect(m.feitas).toEqual(['PV −1', 'Nova rodada', 'Nova rodada'])
    expect(m.ficha().round).toBe(3)
  })
  it('sem conexão, o que esperava sai da tela e a pessoa é avisada', async () => {
    const m = montar()
    m.acoes.fazer('Nova rodada', advanceRound)
    m.acoes.fazer('Nova rodada', advanceRound)
    m.derrubar(); await m.salvou()
    expect(m.visto().round).toBe(2)
    expect(m.avisos).toHaveLength(1)
  })
})
