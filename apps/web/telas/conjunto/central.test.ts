import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../app/client'
import type { RolagemEmConjunto, RolagemEnviada, RolagemRecebida, Soltura } from '../../rede/rolagens'
import { NA_CAIXA, PACIENCIA, pessoa } from '../jogar/amigos'
import type { Preparado } from '../rolagem/chamado'
import { criarCentral } from './central'
import { CANCELOU, NO_AVISO, SEM_VOCE } from './estado'

const enviada = (id: string, m: Partial<RolagemEnviada> = {}): RolagemEnviada => ({
  id, test: 'Luta', set: 'circuito', total: 21, only: null, hidden: false, dice: [{ faces: 20, value: 17, kept: true }, { faces: 6, value: 4, kept: true }], ...m,
})
const recebida = (ficha: string, id = '1', m: Partial<RolagemRecebida> = {}): RolagemRecebida =>
  ({ ...enviada(ficha + ':' + id), characterId: ficha, name: ficha, color: 'azul', age: 0, ...m })
const chamado = (prontos: string[] = [], id = 'j1', quem = ['ana', 'bia']): RolagemEmConjunto =>
  ({ id, skill: 'luta', characters: quem.map(c => ({ characterId: c, name: c, color: 'azul', ready: prontos.includes(c) })) })
const soltura = (fichas: string[], m: Partial<Soltura> = {}): Soltura => ({ id: 'j1', skill: 'luta', age: 0, rolls: fichas.map(f => recebida(f)), ...m })
const preparado = (id = '1', m: Partial<RolagemEnviada> = {}): Preparado & { aoCair: ReturnType<typeof vi.fn<() => void>> } =>
  ({ chave: 'mesa:pericia:luta', pedido: { tipo: 'pericia', id: 'luta' }, rolagem: enviada(id, m), aoCair: vi.fn<() => void>() })

function montar(m: Partial<Parameters<typeof criarCentral>[0]> = {}) {
  const relogio = { agora: 100_000 }, vistas: string[] = []
  const deps = {
    ficha: 'ana', agora: () => relogio.agora, enviar: vi.fn(async (_j: string, _r: RolagemEnviada): Promise<unknown> => ({})), desistir: vi.fn(async (): Promise<unknown> => ({})),
    podeAbrir: () => true, vista: (id: string) => vistas.includes(id), lembrar: (id: string) => { vistas.push(id) }, ...m,
  }
  const c = criarCentral(deps)
  return { c, e: c.estado, deps, relogio, ouvir: c.ouvinte }
}
const semRede = () => Promise.reject(new ApiError(0, 'Sem conexão com o servidor.'))
/** A Ana já preparou, e o mestre espera a Bia. */
async function comAnaPronta(m?: Parameters<typeof montar>[0]) {
  const t = montar(m), p = preparado()
  t.ouvir.aoConjunto(chamado())
  await t.c.aprontar(p, null)
  return { ...t, p }
}

describe('o chamado', () => {
  it('abre a janela uma vez; fechada, ela só volta quando a pessoa pede', () => {
    const { c, e, ouvir } = montar()
    ouvir.aoConjunto(chamado())
    expect(e()).toMatchObject({ janela: true, pronto: false, conjunto: { id: 'j1' } })
    c.fecharJanela()
    ouvir.aoConjunto(chamado(['bia']))
    expect(e().janela).toBe(false)
    expect(e().conjunto!.characters[1].ready).toBe(true)
    c.abrirJanela()
    expect(e().janela).toBe(true)
  })
  it('não interrompe quem digita ou tem outra janela aberta: fica para a faixa', () => {
    const { e, ouvir } = montar({ podeAbrir: () => false })
    ouvir.aoConjunto(chamado())
    expect(e()).toMatchObject({ janela: false, conjunto: { id: 'j1' } })
  })
  it('quem não foi chamado não vê nada, nem quando ele acaba', () => {
    const { e, ouvir } = montar()
    ouvir.aoConjunto(chamado([], 'j1', ['bia', 'caio']))
    ouvir.aoConjunto(null)
    expect(e()).toMatchObject({ conjunto: null, janela: false, aviso: null })
  })
  it('o cancelado some com um aviso, que sai sozinho', () => {
    const { c, e, ouvir, relogio } = montar()
    ouvir.aoConjunto(chamado())
    ouvir.aoConjunto(null)
    expect(e()).toMatchObject({ conjunto: null, janela: false, aviso: { texto: CANCELOU } })
    relogio.agora += NO_AVISO
    c.passar()
    expect(e().aviso).toBeNull()
  })
  it('um chamado novo começa do zero, mesmo sem notícia do fim do anterior', async () => {
    const { e, ouvir } = await comAnaPronta()
    ouvir.aoConjunto(chamado([], 'j2'))
    expect(e()).toMatchObject({ pronto: false, espera: false, janela: true, enviados: [] })
  })
})

describe('ficar pronto', () => {
  it('fecha a janela e abre a caixa; o eco atrasado de outra pessoa não desfaz', async () => {
    const { e, ouvir, p, deps } = await comAnaPronta()
    expect(deps.enviar).toHaveBeenCalledWith('j1', p.rolagem)
    expect(e()).toMatchObject({ pronto: true, espera: true, janela: false, ocupado: false })
    ouvir.aoConjunto(chamado(['bia']))
    expect(e().pronto).toBe(true)
    ouvir.aoConjunto(chamado(['ana']))
    ouvir.aoConjunto(chamado())
    expect(e()).toMatchObject({ pronto: false, espera: false })
    expect(p.aoCair).not.toHaveBeenCalled()
  })
  it('depois de reconectar vale o que a API diz', async () => {
    const { e, ouvir } = await comAnaPronta()
    ouvir.aoAbrir()
    ouvir.aoConjunto(chamado())
    expect(e().pronto).toBe(false)
  })
  it('sem resposta, repetir manda a mesma rolagem; mudar o preparo manda a nova', async () => {
    const enviar = vi.fn(semRede), { c, e, ouvir } = montar({ enviar }), marca = {}
    ouvir.aoConjunto(chamado())
    await c.aprontar(preparado('1'), marca)
    expect(e()).toMatchObject({ pronto: false, ocupado: false })
    expect(e().falha).toContain('mesma')
    await c.aprontar(preparado('2', { total: 9, dice: [{ faces: 20, value: 3, kept: true }, { faces: 6, value: 6, kept: true }] }), marca)
    await c.aprontar(preparado('3'), {})
    await c.aprontar(preparado('4', { dice: [{ faces: 20, value: 3, kept: true }], total: 3 }), {})
    expect(enviar.mock.calls.map(x => (x as unknown as [string, RolagemEnviada])[1].id)).toEqual(['1', '1', '3', '4'])
  })
  it('a resposta que se perdeu chega pela conexão, e os dados voltam ao painel certo', async () => {
    const { c, e, ouvir } = montar({ enviar: vi.fn(semRede) }), p = preparado()
    ouvir.aoConjunto(chamado())
    await c.aprontar(p, null)
    ouvir.aoConjunto(chamado(['ana']))
    expect(e()).toMatchObject({ pronto: true, espera: true, falha: '' })
    ouvir.aoSoltar(soltura(['ana', 'bia']))
    expect(p.aoCair).toHaveBeenCalledTimes(1)
  })
  it('a recusa da API aparece como ela diz, e o próximo envio é outro', async () => {
    const enviar = vi.fn(() => Promise.reject(new ApiError(429, 'Muitas rolagens.'))), { c, e, ouvir } = montar({ enviar }), marca = {}
    ouvir.aoConjunto(chamado())
    await c.aprontar(preparado('1'), marca)
    expect(e()).toMatchObject({ falha: 'Muitas rolagens.', enviados: [] })
    await c.aprontar(preparado('2'), marca)
    expect((enviar.mock.calls[1] as unknown as [string, RolagemEnviada])[1].id).toBe('2')
  })
  it('o toque duplo envia uma vez só', async () => {
    const { c, ouvir, deps } = montar()
    ouvir.aoConjunto(chamado())
    await Promise.all([c.aprontar(preparado('1'), null), c.aprontar(preparado('2'), null)])
    expect(deps.enviar).toHaveBeenCalledTimes(1)
  })
  it('voltar a preparar devolve o painel do teste; sem resposta, continua pronto', async () => {
    const desistir = vi.fn<() => Promise<unknown>>().mockImplementationOnce(semRede).mockResolvedValue({}), { c, e, p, ouvir } = await comAnaPronta({ desistir })
    ouvir.aoConjunto(chamado(['ana']))
    expect(await c.voltar()).toBeNull()
    expect(e()).toMatchObject({ pronto: true, espera: true })
    expect(e().falha).not.toBe('')
    expect(await c.voltar()).toEqual(p.pedido)
    expect(e()).toMatchObject({ pronto: false, espera: false, falha: '' })
    // O aviso de antes, ainda no caminho, não apronta de novo.
    ouvir.aoConjunto(chamado(['ana', 'bia']))
    expect(e().pronto).toBe(false)
  })
  it('depois de recarregar, voltar a preparar reabre a perícia pedida', async () => {
    const { c, e, ouvir } = montar()
    ouvir.aoConjunto(chamado(['ana']))
    expect(e()).toMatchObject({ pronto: true, espera: true, janela: false })
    expect(await c.voltar()).toEqual({ tipo: 'pericia', id: 'luta' })
  })
})

describe('os dados caem', () => {
  it('juntos, do mesmo instante, uma vez só', async () => {
    const { c, e, ouvir, p, relogio } = await comAnaPronta(), visto = vi.fn()
    c.fecharCaixa()
    expect(e()).toMatchObject({ pronto: true, espera: false })
    c.assinar(visto)
    ouvir.aoSoltar(soltura(['ana', 'bia'], { age: 300 }))
    ouvir.aoConjunto(null)
    expect(visto).toHaveBeenCalledTimes(1)
    expect(e()).toMatchObject({ conjunto: null, pronto: false, aviso: null, jogar: [] })
    expect(e().queda!.pessoas.map(a => a.desde)).toEqual([relogio.agora - 300, relogio.agora - 300])
    expect(e().queda!.pessoas.map(pessoa)).toMatchObject([{ id: 'ana', parado: false, total: null }, { id: 'bia', parado: false, total: null }])
    expect(e().queda!.pedido).toEqual(p.pedido)
    expect(p.aoCair).toHaveBeenCalledTimes(1)
    c.fecharCaixa()
    ouvir.aoSoltar(soltura(['ana', 'bia'], { age: 9000 }))
    expect(e().queda).toBeNull()
    expect(p.aoCair).toHaveBeenCalledTimes(1)
  })
  it('ficam até fechar, e o total de quem demora aparece em quatro segundos', async () => {
    const { c, e, ouvir, relogio } = await comAnaPronta()
    ouvir.aoSoltar(soltura(['ana', 'bia']))
    c.parar('ana', 'outra:todos')
    expect(e().queda!.pessoas[0].parou).toBe(false)
    c.parar('ana', 'ana:1:todos')
    expect(e().queda!.pessoas.map(a => a.parou)).toEqual([true, false])
    relogio.agora += PACIENCIA
    c.passar()
    expect(e().queda!.pessoas.map(a => a.parou)).toEqual([true, true])
    relogio.agora += NA_CAIXA * 3
    c.passar()
    expect(e().queda!.pessoas).toHaveLength(2)
  })
  it('quem perdeu a conexão ainda os vê, parados, e a troca de um deles atualiza no lugar', async () => {
    const { e, ouvir } = await comAnaPronta()
    ouvir.aoSoltar(soltura(['ana', 'bia'], { age: 4 * 60_000 }))
    expect(e().queda!.pessoas.map(pessoa)).toMatchObject([{ total: 21 }, { total: 21, parado: true }])
    ouvir.aoRolar(recebida('bia', '2', { only: 1, total: 23 }))
    expect(e().queda!.pessoas.map(a => a.rolagem.id)).toEqual(['ana:1', 'bia:2'])
    expect(pessoa(e().queda!.pessoas[1])).toMatchObject({ parado: false, dados: [{ faces: 6 }] })
    // Uma jogada de antes da queda, reenviada, não toma o lugar.
    ouvir.aoRolar(recebida('ana', '0', { age: 5 * 60_000 }))
    expect(e().queda!.pessoas[0].rolagem.id).toBe('ana:1')
    expect(e().jogar).toEqual([])
  })
  it('a soltura já fechada não abre de novo ao recarregar a página', () => {
    const { e, ouvir } = montar({ vista: () => true })
    ouvir.aoSoltar(soltura(['ana', 'bia'], { age: 9000 }))
    expect(e()).toMatchObject({ queda: null, jogar: [] })
  })
  it('a ordem trocada, com o fim antes dos dados, ainda abre a caixa', async () => {
    const { e, ouvir, p } = await comAnaPronta()
    ouvir.aoConjunto(null)
    expect(e().aviso?.texto).toBe(CANCELOU)
    ouvir.aoSoltar(soltura(['ana', 'bia']))
    expect(e().aviso).toBeNull()
    expect(e().queda!.pessoas).toHaveLength(2)
    expect(p.aoCair).toHaveBeenCalledTimes(1)
  })
  it('voltar a preparar no instante da queda não perde os dados', async () => {
    const { c, e, ouvir, p } = await comAnaPronta()
    await c.voltar()
    ouvir.aoSoltar(soltura(['ana', 'bia']))
    expect(e().queda).not.toBeNull()
    expect(p.aoCair).toHaveBeenCalledTimes(1)
  })
  it('a última a ficar pronta recebe os dados antes da resposta do envio, e não fica presa', async () => {
    let responder = () => {}
    const { c, e, ouvir } = montar({ enviar: () => new Promise<unknown>(ok => { responder = () => ok({}) }) }), p = preparado()
    ouvir.aoConjunto(chamado(['bia']))
    const envio = c.aprontar(p, null)
    ouvir.aoSoltar(soltura(['ana', 'bia'])); ouvir.aoConjunto(null)
    responder(); await envio
    expect(e()).toMatchObject({ conjunto: null, pronto: false, espera: false, ocupado: false })
    expect(e().queda).not.toBeNull()
    expect(p.aoCair).toHaveBeenCalledTimes(1)
  })
  it('quem demorou é avisado, e os dados vão para a Jogar', () => {
    const { e, ouvir } = montar()
    ouvir.aoConjunto(chamado(['bia']))
    ouvir.aoSoltar(soltura(['bia', 'caio']))
    ouvir.aoConjunto(null)
    expect(e()).toMatchObject({ conjunto: null, janela: false, queda: null, aviso: { texto: SEM_VOCE } })
    expect(e().jogar.map(a => a.rolagem.characterId)).toEqual(['bia', 'caio'])
  })
  it('quem não foi chamado só vê os que estão no prazo, sem aviso', () => {
    const { e, ouvir } = montar()
    ouvir.aoSoltar(soltura(['bia']))
    expect(e()).toMatchObject({ aviso: null, jogar: [{ rolagem: { characterId: 'bia' } }] })
    ouvir.aoSoltar(soltura(['caio'], { id: 'j0', age: NA_CAIXA }))
    expect(e().jogar).toHaveLength(1)
  })
})

describe('a caixa da Jogar', () => {
  it('a própria rolagem não volta, e as dos outros saem no prazo', () => {
    const { c, e, ouvir, relogio } = montar()
    ouvir.aoRolar(recebida('ana')); ouvir.aoRolar(recebida('bia'))
    expect(e().jogar.map(a => a.rolagem.characterId)).toEqual(['bia'])
    expect(c.proximo()).toBe(relogio.agora + PACIENCIA)
    relogio.agora += PACIENCIA; c.passar()
    expect(e().jogar[0].parou).toBe(true)
    relogio.agora += NA_CAIXA - PACIENCIA; c.passar()
    expect(e().jogar).toEqual([])
    expect(c.proximo()).toBe(Infinity)
  })
  it('o suspense aparece e sai sozinho', () => {
    const { c, e, ouvir, relogio } = montar()
    ouvir.aoSuspense(2000)
    expect(e().suspense).toBe(relogio.agora + 8000)
    relogio.agora += 8000; c.passar()
    expect(e().suspense).toBe(0)
  })
})
