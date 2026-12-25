import { emptySheet } from '@rpg/rules'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Character } from '../app/client'
import { completarFicha, criarLeitura } from './leitura'

const lido = (sheet: object, mais: object = {}) => ({ id: 'f', name: 'Irene', active: true, version: '1', revision: 3, updatedAt: '', sheet, ...mais }) as Character
afterEach(() => vi.unstubAllGlobals())

describe('leitura da ficha', () => {
  it('completa o que faltar, também dentro dos grupos', () => {
    const s = completarFicha({ name: 'Irene', attributes: { forca: 3 }, essence: null } as never)
    expect(s).toMatchObject({ name: 'Irene', items: [], essence: emptySheet().essence, attributes: { forca: 3, brio: 1 } })
    expect(completarFicha(undefined)).toEqual(emptySheet())
  })
  it('recusa toda gravação, sem falar com a rede e sem mudar a ficha', async () => {
    const rede = vi.fn()
    vi.stubGlobal('fetch', rede)
    const sessao = criarLeitura(lido({ name: 'Irene' })), { ficha } = sessao.estado()
    for (const pedido of [sessao.editar({ ...ficha!, name: 'X' }), sessao.agir({ ...ficha!, pv: 9 }, 'Curar'), sessao.concluir(), sessao.previa.salvar()]) {
      expect(pedido.aceito).toBe(false)
      expect((await pedido.fim).ok).toBe(false)
    }
    expect((await sessao.desfazer()).ok).toBe(false)
    expect(sessao.estado().ficha).toBe(ficha)
    expect(rede).not.toHaveBeenCalled()
  })
  it('guarda as escolhas da tela, recebe a versão nova e mostra o rascunho como ficha em jogo', () => {
    const sessao = criarLeitura(lido({ name: 'Irene' }, { active: false }))
    sessao.esperar('escolhida', () => 'eco')
    sessao.receber(lido({ name: 'Irene', pv: 4 }, { active: false }))
    expect(sessao.estado()).toMatchObject({ espera: { escolhida: 'eco' }, ficha: { pv: 4 }, personagem: { active: true } })
  })
})
