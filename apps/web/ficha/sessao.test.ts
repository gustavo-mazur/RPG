import { describe, expect, it } from 'vitest'
import { assentar, mundo } from './apoio'
import { criarSessao, type Mudanca } from './sessao'
import { ACAO_DE_MANTER, type Comparacao } from './versoes'

const chave = 'rpg:ana:f1'
async function aberta(opcoes?: Parameters<typeof mundo>[0]) {
  const m = mundo(opcoes)
  const sessao = criarSessao({ conta: 'ana', id: 'f1' }, m.ambiente)
  const largar = sessao.abrir()
  await assentar()
  return { m, sessao, largar, estado: sessao.estado }
}
const naFila = (m: ReturnType<typeof mundo>) => (m.guardado.get(chave) ?? []) as Mudanca[]

describe('fila de salvamento', () => {
  it('mostra a edição na hora, guarda no aparelho e envia após a pausa', async () => {
    const { m, sessao, estado } = await aberta()
    const { aceito, fim } = sessao.editar(m.nome('A'))
    expect(aceito).toBe(true)
    expect(estado()).toMatchObject({ situacao: 'salvando', pendentes: 1, temPendencias: true, ocupada: false, ficha: { name: 'A' } })
    await assentar()
    expect(naFila(m)).toHaveLength(1)
    expect(Object.keys(naFila(m)[0]).sort()).toEqual(['operationId', 'path', 'revision', 'sheet'])
    expect(m.gravacoes()).toHaveLength(0)
    await m.passar(450)
    expect(await fim).toEqual({ ok: true })
    expect(m.gravacoes()).toMatchObject([{ metodo: 'PATCH', caminho: '/characters/f1', corpo: { revision: 3 } }])
    expect(m.gravacoes()[0].corpo).not.toHaveProperty('path')
    expect(estado()).toMatchObject({ situacao: 'salva', pendentes: 0, temPendencias: false })
    expect(m.guardado.has(chave)).toBe(false)
  })

  it('sem conexão agrupa as edições não enviadas e repete a primeira com o mesmo identificador', async () => {
    const { m, sessao, estado } = await aberta()
    m.falhas.push('depois')
    const primeira = sessao.editar(m.nome('A'))
    await m.passar(450)
    expect(estado()).toMatchObject({ situacao: 'aguardando', falha: { tipo: 'temporaria' } })
    const segunda = sessao.editar(m.nome('B'))
    sessao.editar(m.nome('C'))
    await assentar()
    expect(naFila(m).map(x => [x.sheet?.name, x.revision])).toEqual([['A', 3], ['C', 4]])
    m.reconectar()
    await assentar()
    expect(await primeira.fim).toEqual({ ok: true })
    expect(await segunda.fim).toEqual({ ok: true })
    const [a, b] = m.gravacoes()
    expect(b.corpo).toEqual(a.corpo)
    expect(m.servidor()).toMatchObject({ revision: 5, sheet: { name: 'C' } })
  })

  it('tenta sozinha a cada 5 s com erro do servidor', async () => {
    const { m, sessao, estado } = await aberta()
    m.falhas.push(503)
    sessao.editar(m.nome('A'))
    await m.passar(450)
    expect(estado().situacao).toBe('aguardando')
    await m.passar(5000)
    expect(estado().situacao).toBe('salva')
  })

  it('retoma o que uma versão anterior deixou no aparelho e descarta a antiga rota /reopen', async () => {
    const m = mundo()
    m.guardado.set(chave, [
      { path: '/reopen', revision: 3, operationId: 'velha' },
      { path: '', revision: 3, operationId: 'x', sheet: m.nome('Offline'), action: undefined, cast: undefined, section: undefined },
    ])
    const sessao = criarSessao({ conta: 'ana', id: 'f1' }, m.ambiente)
    sessao.abrir()
    await assentar()
    expect(m.gravacoes().map(p => p.corpo?.operationId)).toEqual(['x'])
    expect(sessao.estado()).toMatchObject({ situacao: 'salva', ficha: { name: 'Offline' } })
    expect(m.guardado.has(chave)).toBe(false)
  })

  it('reaberta depois de perder uma resposta, a edição seguinte não vira conflito', async () => {
    const { m, sessao, largar } = await aberta()
    m.falhas.push('depois', 0, 0)
    sessao.editar(m.nome('A'))
    await m.passar(450)
    await largar()
    const outra = criarSessao({ conta: 'ana', id: 'f1' }, m.ambiente)
    outra.abrir()
    await assentar()
    expect(outra.estado().situacao).toBe('aguardando')
    outra.editar(m.nome('B'))
    await m.passar(450)
    expect(outra.estado().situacao).toBe('salva')
    expect(m.servidor()).toMatchObject({ revision: 5, sheet: { name: 'B' } })
  })

  it('ao largar, envia já o que falta e para de tentar', async () => {
    const { m, sessao, largar } = await aberta()
    sessao.editar(m.nome('A'))
    expect(await largar()).toBe(true)
    expect(m.servidor().sheet.name).toBe('A')

    const b = await aberta()
    b.m.falhas.push(0)
    const { fim } = b.sessao.editar(b.m.nome('B'))
    await b.largar()
    expect(await fim).toMatchObject({ ok: false, motivo: 'sem-conexao' })
    expect(b.m.agendados()).toBe(0)
    expect(naFila(b.m)).toHaveLength(1)
  })

  it('abrir, largar e abrir de novo, como no modo estrito do React, carrega uma ficha só', async () => {
    const m = mundo()
    const sessao = criarSessao({ conta: 'ana', id: 'f1' }, m.ambiente)
    void sessao.abrir()()
    sessao.abrir()
    await assentar()
    expect(sessao.estado().situacao).toBe('salva')
    sessao.editar(m.nome('A'))
    await m.passar(450)
    expect(m.gravacoes()).toHaveLength(1)
  })

  it('avisa quando o aparelho não guarda, mas continua salvando', async () => {
    const { m, sessao, estado } = await aberta()
    m.ambiente.armazenamento.guardar = async () => { throw new Error('cheio') }
    sessao.editar(m.nome('A'))
    await m.passar(450)
    expect(estado()).toMatchObject({ semArmazenamento: true, situacao: 'salva' })
  })
})

describe('falhas', () => {
  it('só o 409 é conflito, e ele bloqueia edições até descartar', async () => {
    const { m, sessao, estado } = await aberta()
    m.outraSessao('Outra')
    const { fim } = sessao.editar(m.nome('Minha'))
    await m.passar(450)
    expect(await fim).toMatchObject({ ok: false, motivo: 'conflito' })
    expect(estado()).toMatchObject({ situacao: 'conflito', ficha: { name: 'Minha' }, falha: { codigo: 409 } })
    expect(sessao.editar(m.nome('X')).aceito).toBe(false)
    sessao.tentarDeNovo()
    await assentar()
    expect(m.gravacoes()).toHaveLength(1)
    expect(naFila(m)).toHaveLength(1)
    expect(await sessao.descartar()).toEqual({ ok: true })
    expect(estado()).toMatchObject({ situacao: 'salva', pendentes: 0, ficha: { name: 'Outra' } })
    expect(m.guardado.has(chave)).toBe(false)
  })

  it.each([400, 401, 403, 404, 413, 422])('%i é recusa com mensagem: guarda a edição e permite tentar de novo', async codigo => {
    const { m, sessao, estado } = await aberta()
    m.falhas.push(codigo)
    const { fim } = sessao.editar(m.nome('A'))
    await m.passar(450)
    expect(await fim).toMatchObject({ ok: false, motivo: 'recusada' })
    expect(estado()).toMatchObject({ situacao: 'recusada', falha: { tipo: 'recusada', codigo }, ficha: { name: 'A' }, pendentes: 1 })
    expect(estado().falha!.mensagem).not.toBe('')
    expect(naFila(m)).toHaveLength(1)
    await m.passar(60_000)
    expect(m.gravacoes()).toHaveLength(1)
    sessao.tentarDeNovo()
    await assentar()
    expect(estado()).toMatchObject({ situacao: 'salva', pendentes: 0 })
    expect(m.servidor().sheet.name).toBe('A')
  })

  it('corrigir a ficha depois de uma recusa de conteúdo envia só a corrigida', async () => {
    const { m, sessao, estado } = await aberta()
    m.falhas.push(400)
    sessao.editar(m.nome('ruim'))
    await m.passar(450)
    sessao.editar(m.nome('boa'))
    await m.passar(450)
    expect(estado().situacao).toBe('salva')
    expect(m.gravacoes().map(p => [p.corpo?.sheet?.name, p.corpo?.revision])).toEqual([['ruim', 3], ['boa', 3]])
  })

  it('a edição feita durante o envio entra no lugar da que foi recusada', async () => {
    const { m, sessao, estado } = await aberta()
    let responder!: (codigo: number) => void
    m.falhas.push(new Promise(resolve => { responder = resolve }))
    const ruim = sessao.editar(m.nome('ruim'))
    await m.passar(450)
    sessao.editar(m.nome('boa'))
    responder(400)
    await assentar()
    expect(estado().situacao).toBe('salva')
    expect(await ruim.fim).toEqual({ ok: true })
    expect(m.servidor()).toMatchObject({ revision: 4, sheet: { name: 'boa' } })
  })

  it('com 401, novas edições se juntam à fila sem descartar a que foi recusada', async () => {
    const { m, sessao, estado } = await aberta()
    m.falhas.push(401)
    sessao.editar(m.nome('A'))
    await m.passar(450)
    expect(sessao.editar(m.nome('B')).aceito).toBe(true)
    expect(estado()).toMatchObject({ situacao: 'recusada', pendentes: 2 })
    sessao.tentarDeNovo()
    await assentar()
    expect(m.servidor()).toMatchObject({ revision: 5, sheet: { name: 'B' } })
  })

  it('descartar sem conexão não perde nada', async () => {
    const { m, sessao, estado } = await aberta()
    m.falhas.push(403)
    sessao.editar(m.nome('A'))
    await m.passar(450)
    m.cairRede(true)
    expect(await sessao.descartar()).toMatchObject({ ok: false, motivo: 'sem-conexao' })
    expect(estado()).toMatchObject({ situacao: 'recusada', pendentes: 1, ocupada: false, ficha: { name: 'A' } })
    expect(naFila(m)).toHaveLength(1)
  })

  it('sem conseguir abrir, explica e tenta de novo', async () => {
    const m = mundo()
    m.cairRede(true)
    const sessao = criarSessao({ conta: 'ana', id: 'f1' }, m.ambiente)
    sessao.abrir()
    await assentar()
    expect(sessao.estado()).toMatchObject({ situacao: 'nao-abriu', falha: { tipo: 'temporaria' } })
    m.cairRede(false)
    sessao.tentarDeNovo()
    await assentar()
    expect(sessao.estado().situacao).toBe('salva')
  })
})

describe('conflito: manter a minha versão', () => {
  async function emConflito(opcoes?: Parameters<typeof mundo>[0]) {
    const a = await aberta(opcoes)
    a.m.outraSessao('Outra')
    a.sessao.editar(a.m.nome('Minha'))
    await a.m.passar(450)
    expect(a.estado().situacao).toBe('conflito')
    return a
  }

  it('mostra o que será trocado, grava sobre a versão do servidor e deixa desfazer', async () => {
    const { m, sessao, estado } = await emConflito()
    let vista: Comparacao | undefined
    expect(await sessao.manterMinha(c => { vista = c; return true })).toEqual({ ok: true })
    expect(vista).toMatchObject({ trocados: ['name'], ficam: [], servidor: { name: 'Outra' }, minha: { name: 'Minha' } })
    expect(estado()).toMatchObject({ situacao: 'salva', pendentes: 0, ficha: { name: 'Minha' } })
    expect(m.servidor()).toMatchObject({ revision: 5, sheet: { name: 'Minha' } })
    expect(m.gravacoes().at(-1)).toMatchObject({ metodo: 'POST', caminho: '/characters/f1/actions', corpo: { revision: 4, action: ACAO_DE_MANTER } })
    expect(m.guardado.has(chave)).toBe(false)
    // A versão do servidor não se perdeu: Desfazer a traz de volta.
    expect(await sessao.desfazer()).toEqual({ ok: true })
    expect(estado().ficha?.name).toBe('Outra')
  })

  it('sem o sim da pessoa, ou sem conexão, nada muda', async () => {
    const { m, sessao, estado } = await emConflito()
    const antes = naFila(m)
    expect(await sessao.manterMinha(() => false)).toMatchObject({ ok: false, motivo: 'cancelada' })
    m.cairRede(true)
    expect(await sessao.manterMinha(() => true)).toMatchObject({ ok: false, motivo: 'sem-conexao' })
    expect(await sessao.comparar()).toMatchObject({ ok: false, motivo: 'sem-conexao' })
    expect(estado()).toMatchObject({ situacao: 'conflito', pendentes: 1, ficha: { name: 'Minha' } })
    expect(naFila(m)).toEqual(antes)
    expect(m.servidor().sheet.name).toBe('Outra')
  })

  it('comparar só lê', async () => {
    const { m, sessao, estado } = await emConflito()
    const feitas = m.gravacoes().length
    expect(await sessao.comparar()).toMatchObject({ ok: true, comparacao: { trocados: ['name'] } })
    expect(m.gravacoes()).toHaveLength(feitas)
    expect(estado().situacao).toBe('conflito')
  })

  it('se o servidor mudar de novo enquanto a pessoa decide, volta o conflito com a minha versão guardada', async () => {
    const { m, sessao, estado } = await emConflito()
    expect(await sessao.manterMinha(() => { m.outraSessao('Terceira'); return true })).toMatchObject({ ok: false, motivo: 'conflito' })
    expect(estado()).toMatchObject({ situacao: 'conflito', pendentes: 1, ficha: { name: 'Minha' } })
    expect(naFila(m)[0].sheet?.name).toBe('Minha')
    expect(m.servidor().sheet.name).toBe('Terceira')
  })

  it('a queda da rede no envio deixa a versão na fila, que segue sozinha', async () => {
    const { m, sessao, estado } = await emConflito()
    m.falhas.push('depois')
    const fim = sessao.manterMinha(() => true)
    await assentar()
    expect(estado()).toMatchObject({ situacao: 'aguardando', pendentes: 1, ficha: { name: 'Minha' } })
    expect(naFila(m)).toHaveLength(1)
    m.reconectar()
    expect(await fim).toEqual({ ok: true })
    expect(m.servidor()).toMatchObject({ revision: 5, sheet: { name: 'Minha' } })
  })

  it('escolher a do servidor enquanto a pergunta está aberta vale, e a resposta atrasada não grava', async () => {
    const { m, sessao, estado } = await emConflito()
    let responder!: (sim: boolean) => void
    const fim = sessao.manterMinha(() => new Promise(r => { responder = r }))
    await assentar()
    await sessao.descartar()
    responder(true)
    expect(await fim).toMatchObject({ ok: false, motivo: 'ocupada' })
    expect(estado()).toMatchObject({ situacao: 'salva', ficha: { name: 'Outra' } })
    expect(m.servidor().revision).toBe(4)
  })

  it('sem diferença entre as versões, só sai do conflito', async () => {
    const { m, sessao, estado } = await aberta()
    m.outraSessao('Igual')
    sessao.editar(m.nome('Igual'))
    await m.passar(450)
    expect(await sessao.manterMinha(c => c.trocados.length === 0)).toEqual({ ok: true })
    expect(estado()).toMatchObject({ situacao: 'salva', pendentes: 0 })
    expect(m.servidor().revision).toBe(4)
  })

  it('no rascunho vai como edição, e concluir continua na fila', async () => {
    const { m, sessao, estado } = await aberta({ ativa: false })
    m.outraSessao('Outra')
    sessao.editar(m.nome('Minha'))
    sessao.concluir()
    await assentar()
    expect(estado().situacao).toBe('conflito')
    expect(await sessao.manterMinha(() => true)).toEqual({ ok: true })
    expect(m.servidor()).toMatchObject({ active: true, sheet: { name: 'Minha' } })
    expect(m.gravacoes().slice(-2).map(p => p.metodo)).toEqual(['PATCH', 'POST'])
  })

  it('não mistura rascunho com ficha concluída em outro aparelho', async () => {
    const { m, sessao, estado } = await aberta({ ativa: false })
    m.outraSessao('Outra')
    m.servidor().active = true
    sessao.editar(m.nome('Minha'))
    await m.passar(450)
    expect(await sessao.manterMinha(() => true)).toMatchObject({ ok: false, motivo: 'recusada' })
    expect(estado()).toMatchObject({ situacao: 'conflito', ficha: { name: 'Minha' }, pendentes: 1 })
  })

  it('fora do conflito não faz nada', async () => {
    const { m, sessao } = await aberta()
    expect(await sessao.manterMinha(() => true)).toMatchObject({ ok: false, motivo: 'ocupada' })
    expect(m.gravacoes()).toHaveLength(0)
  })
})

describe('ações', () => {
  it('uma ação pedida com edição na fila espera a edição salvar e então vai', async () => {
    const { m, sessao, estado } = await aberta()
    const edicao = sessao.editar(m.nome('A'))
    const acao = sessao.agir({ ...m.nome('A'), pe: 1 }, 'PE 2 → 1')
    expect(acao.aceito).toBe(true)
    expect(estado().ocupada).toBe(true)
    await assentar()
    expect(await edicao.fim).toEqual({ ok: true })
    expect(await acao.fim).toEqual({ ok: true })
    expect(m.gravacoes().map(p => [p.metodo, p.corpo?.revision])).toEqual([['PATCH', 3], ['POST', 4]])
    expect(m.servidor().sheet).toMatchObject({ name: 'A', pe: 1 })
  })

  it('se a edição da frente for recusada, a ação não vai e a falha é informada', async () => {
    const { m, sessao, estado } = await aberta()
    m.falhas.push(400)
    sessao.editar(m.nome('A'))
    const { fim } = sessao.agir(m.nome('A'), 'Dano')
    expect(await fim).toMatchObject({ ok: false, motivo: 'recusada', mensagem: 'erro 400' })
    expect(m.gravacoes()).toHaveLength(1)
    expect(estado()).toMatchObject({ pendentes: 2, situacao: 'recusada' })
  })

  it('com uma ação na fila, recusa outra mudança e diz por quê', async () => {
    const { m, sessao } = await aberta()
    sessao.agir(m.nome('A'), 'Dano')
    for (const pedido of [sessao.agir(m.nome('A'), 'Dano'), sessao.editar(m.nome('B')), sessao.concluir()]) {
      expect(pedido).toMatchObject({ aceito: false, mensagem: 'Aguarde a ação anterior ser salva.' })
      expect(await pedido.fim).toMatchObject({ ok: false, motivo: 'ocupada' })
    }
    await assentar()
    expect(m.gravacoes()).toHaveLength(1)
  })
})

describe('desfazer e histórico', () => {
  it('desfaz várias ações, uma de cada vez, até a primeira edição', async () => {
    const { m, sessao, estado } = await aberta()
    sessao.editar(m.nome('base'))
    await m.passar(450)
    for (const nome of ['1', '2', '3']) await sessao.agir(m.nome(nome), 'Ação ' + nome).fim
    const perguntas: string[] = []
    for (const antes of ['2', '1', 'base']) {
      expect(await sessao.desfazer(r => { perguntas.push(r.action); return true })).toEqual({ ok: true })
      expect(estado().ficha?.name).toBe(antes)
    }
    expect(perguntas).toEqual(['Ação 3', 'Ação 2', 'Ação 1'])
    expect(await sessao.desfazer()).toMatchObject({ ok: false, motivo: 'nada-a-desfazer' })
  })

  it('dois toques desfazem uma vez só, e cancelar não faz nada', async () => {
    const { m, sessao } = await aberta()
    await sessao.agir(m.nome('1'), 'Ação 1').fim
    expect(await sessao.desfazer(() => false)).toMatchObject({ ok: false, motivo: 'cancelada' })
    const [a, b] = await Promise.all([sessao.desfazer(), sessao.desfazer()])
    expect(a).toEqual({ ok: true })
    expect(b).toMatchObject({ ok: false, motivo: 'ocupada' })
    expect(m.gravacoes()).toHaveLength(2)
  })

  it('salva a edição pendente antes, e ela impede desfazer o que veio antes dela', async () => {
    const { m, sessao } = await aberta()
    await sessao.agir(m.nome('1'), 'Ação 1').fim
    sessao.editar(m.nome('editada'))
    expect(await sessao.desfazer()).toMatchObject({ ok: false, motivo: 'nada-a-desfazer' })
    expect(m.servidor().sheet.name).toBe('editada')
  })

  it('sem o histórico, informa e não desfaz às cegas', async () => {
    const { m, sessao, estado } = await aberta()
    m.falharHistorico(true)
    expect(await sessao.desfazer()).toMatchObject({ ok: false, motivo: 'sem-conexao' })
    expect(estado().historico.situacao).toBe('falhou')
    m.falharHistorico(false)
    expect(await sessao.desfazer()).toMatchObject({ motivo: 'nada-a-desfazer' })
  })

  it('só busca o histórico enquanto ele é mostrado, e não a cada edição', async () => {
    const { m, sessao, estado } = await aberta()
    await sessao.agir(m.nome('1'), 'Ação 1').fim
    await assentar()
    expect(m.consultas()).toBe(0)
    const parar = sessao.verHistorico()
    expect(estado().historico.situacao).toBe('carregando')
    await assentar()
    expect(m.consultas()).toBe(1)
    expect(estado().historico).toMatchObject({ situacao: 'atual', desfazivel: { action: 'Ação 1' } })

    sessao.editar(m.nome('x'))
    await m.passar(450)
    expect(m.consultas()).toBe(1)
    expect(estado().historico).toMatchObject({ situacao: 'atual', desfazivel: undefined })

    await sessao.agir(m.nome('2'), 'Ação 2').fim
    await assentar()
    expect(m.consultas()).toBe(2)
    parar()
    await sessao.agir(m.nome('3'), 'Ação 3').fim
    await assentar()
    expect(m.consultas()).toBe(2)
    expect(estado().historico).toMatchObject({ situacao: 'antigo', desfazivel: undefined })
  })

  it('na criação consulta uma vez, para reconhecer a ficha reaberta', async () => {
    const { m, sessao, estado } = await aberta({ ativa: false, reaberta: true })
    expect(estado().reaberta).toBe(true)
    for (const nome of ['a', 'b', 'c']) { sessao.editar(m.nome(nome)); await m.passar(450) }
    expect(m.consultas()).toBe(1)
    expect(estado().reaberta).toBe(true)
  })
})

describe('prévia e rolagem em espera', () => {
  it('a prévia não grava, conta como pendência e é salva como ação da seção', async () => {
    const { m, sessao, estado } = await aberta()
    sessao.previa.abrir('attributes')
    expect(estado()).toMatchObject({ previa: { mudou: false }, temPendencias: false })
    const nova = estado().previa!.ficha
    sessao.previa.mudar({ ...nova, name: 'ignorado', attributes: { ...nova.attributes, forca: 3 } })
    expect(estado()).toMatchObject({ previa: { mudou: true, ficha: { name: 'Vento', attributes: { forca: 3 } } }, temPendencias: true, pendentes: 0 })
    expect(estado().ficha!.attributes.forca).toBe(1)
    const { fim } = sessao.previa.salvar()
    expect(estado().previa).toBeUndefined()
    expect(await fim).toEqual({ ok: true })
    expect(m.gravacoes()[0].corpo).toMatchObject({ section: 'attributes', action: 'Atributos editados' })
  })

  it('sem poder salvar, a prévia continua aberta', async () => {
    const { m, sessao, estado } = await aberta()
    sessao.previa.abrir('attributes')
    const nova = estado().previa!.ficha
    sessao.previa.mudar({ ...nova, attributes: { ...nova.attributes, forca: 2 } })
    sessao.agir(m.nome('x'), 'Dano')
    expect(sessao.previa.salvar().aceito).toBe(false)
    expect(estado().previa?.mudou).toBe(true)
  })

  it('a rolagem em espera sobrevive a ações e termina ao concluir a criação ou largar a ficha', async () => {
    const { m, sessao, estado, largar } = await aberta({ ativa: false })
    sessao.esperar('test:luta', () => ({ values: [7] }))
    sessao.editar(m.nome('A'))
    await m.passar(450)
    expect(estado().espera).toEqual({ 'test:luta': { values: [7] } })
    await sessao.concluir().fim
    expect(estado().espera).toEqual({})
    sessao.esperar('nota', () => 1)
    await largar()
    expect(estado().espera).toEqual({})
  })
})
