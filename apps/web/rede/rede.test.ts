import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { aoPerderSessao, ApiError } from '../app/client'
import * as anotacoes from './anotacoes'
import * as campanhas from './campanhas'
import * as conta from './conta'
import * as leitura from './leitura'
import * as operacoes from './operacoes'
import * as perfil from './perfil'
import * as personagens from './personagens'
import * as rolagens from './rolagens'

const pedidos: { rota: string; corpo?: unknown; autorizacao: string | null }[] = []
let resposta = () => new Response('{}')
beforeEach(() => {
  pedidos.length = 0
  resposta = () => new Response('{}')
  vi.stubGlobal('fetch', async (url: string, { method = 'GET', body, headers }: RequestInit = {}) => {
    pedidos.push({
      rota: method + ' ' + url, corpo: typeof body === 'string' ? JSON.parse(body) : undefined, autorizacao: new Headers(headers).get('authorization'),
    })
    return resposta()
  })
})
afterEach(() => vi.unstubAllGlobals())

/** As rotas declaradas nos controladores da API, com os parâmetros trocados por `:`. */
function rotasDaApi() {
  const pasta = join(__dirname, '../../api/src')
  const rotas = new Set<string>()
  for (const arquivo of readdirSync(pasta).filter(nome => nome.endsWith('.ts'))) {
    let base = ''
    for (const [, tipo, caminho = ''] of readFileSync(join(pasta, arquivo), 'utf8').matchAll(/@(Controller|Get|Post|Patch|Delete|Put)\((?:'([^']*)')?\)/g)) {
      if (tipo === 'Controller') base = caminho
      else rotas.add(tipo.toUpperCase() + ' /api' + [base, caminho].filter(Boolean).map(parte => '/' + parte).join('').replace(/:\w+/g, ':'))
    }
  }
  return rotas
}

it('há uma função para cada rota da API, e nenhuma para rota que não existe', async () => {
  const op = { revision: 1, operationId: 'o' }, sheet = {} as never, textos = { title: '', body: '' }
  const crop = { x: 0, y: 0, zoom: 1 }
  // Os parâmetros são `:`, para o pedido sair igual ao modelo da rota.
  vi.stubGlobal('encodeURIComponent', (texto: string) => texto)
  await Promise.all([
    conta.quemSou(), conta.entrar({ email: '', password: '' }), conta.criarConta({ name: '', email: '', password: '' }), conta.sair(),
    conta.pedirNovaSenha(''), conta.definirNovaSenha('', ''),
    personagens.listarPersonagens(), personagens.criarPersonagem(), personagens.abrirPersonagem(':'), personagens.duplicarPersonagem(':'),
    personagens.excluirPersonagem(':'), personagens.guardarEtapa(':', 2), personagens.abrirExtrato(':'), personagens.listarLinks(':'),
    personagens.criarLink(':'), personagens.revogarLink(':', ':'),
    operacoes.salvarFicha(':', { ...op, sheet }), operacoes.concluirCriacao(':', op), operacoes.cancelarReabertura(':', op),
    operacoes.registrarAcao(':', { ...op, sheet, action: 'x' }), operacoes.desfazerAcao(':', ':', op), operacoes.listarAcoes(':'),
    perfil.abrirPerfil(':'), perfil.salvarPerfil(':', { revision: 0, description: '', history: '' }),
    perfil.enviarImagem(':', { thumb: '', crop }), perfil.removerImagem(':'), perfil.baixarImagem(':', 'v'),
    ...[{ ficha: ':' }, { campanha: ':' }].flatMap(caderno => [
      anotacoes.listarNotas(caderno), anotacoes.criarNota(caderno, { id: 'n', ...textos }),
      anotacoes.salvarNota(caderno, ':', { revision: 0, ...textos }), anotacoes.excluirNota(caderno, ':'),
    ]),
    anotacoes.listarAreas(':'), anotacoes.criarArea(':', { id: 'a', name: 'A' }), anotacoes.renomearArea(':', ':', 'B'), anotacoes.excluirArea(':', ':'),
    campanhas.listarCampanhas(), campanhas.criarCampanha('C'), campanhas.abrirConvite(':'), campanhas.aceitarConvite('X'), campanhas.abrirCampanha(':'),
    campanhas.sairDaCampanha(':'), campanhas.levarFicha(':', 'f'), campanhas.retirarFicha(':', ':'), campanhas.renomearCampanha(':', 'D'),
    campanhas.excluirCampanha(':'), campanhas.trocarConvite(':'), campanhas.removerJogador(':', ':'), campanhas.lerFichaDoJogador(':', ':'),
    leitura.lerPeloLink('s'), leitura.lerImagemPeloLink('s', 'v'),
    rolagens.abrirDados(':'), rolagens.pintarDados(':', 'azul'), rolagens.enviarRolagem(':', {} as never),
    rolagens.abrirDadosDoMestre(':'), rolagens.pintarDadosDoMestre(':', 'azul'), rolagens.listarRolagensDoDia(':'),
    rolagens.rolarComoMestre(':', {} as never), rolagens.revelarRolagem(':', ':'), rolagens.fazerSuspense(':'),
    rolagens.chamarConjunto(':', {} as never), rolagens.cancelarConjunto(':', ':'), rolagens.soltarConjunto(':', ':'),
    rolagens.ficarPronto(':', 'j', {} as never), rolagens.voltarAPreparar(':'),
  ])
  const feitas = new Set(pedidos.map(pedido => pedido.rota.replace(/\?.*/, '')))
  feitas.add('GET ' + perfil.miniatura(':', 'v').replace(/\?.*/, ''))
  // Quem abre esta é o `EventSource`.
  feitas.add('GET ' + rolagens.ondeOuvir(':'))
  const api = rotasDaApi()
  api.delete('GET /api/health')
  expect(api.size).toBeGreaterThan(40)
  expect([...feitas].sort()).toEqual([...api].sort())
})

it('codifica o que vem de fora e manda o segredo do link só no cabeçalho', async () => {
  await personagens.abrirPersonagem('../auth/me?x')
  await leitura.lerPeloLink('segredo-do-link')
  expect(pedidos.map(pedido => pedido.rota)).toEqual(['GET /api/characters/..%2Fauth%2Fme%3Fx', 'GET /api/shared/character'])
  expect(pedidos[1].autorizacao).toBe('Bearer segredo-do-link')
})

it('um 401 avisa que a sessão terminou, menos ao entrar com a senha errada', async () => {
  const avisar = vi.fn()
  const parar = aoPerderSessao(avisar)
  resposta = () => new Response('{"message":"Entre para continuar."}', { status: 401 })
  await expect(conta.entrar({ email: '', password: '' })).rejects.toBeInstanceOf(ApiError)
  await expect(conta.quemSou()).resolves.toBeNull()
  expect(avisar).not.toHaveBeenCalled()
  await expect(personagens.listarPersonagens()).rejects.toMatchObject({ status: 401 })
  await expect(perfil.baixarImagem('f', 'v')).rejects.toMatchObject({ status: 401 })
  expect(avisar).toHaveBeenCalledTimes(2)
  parar()
  await expect(personagens.listarPersonagens()).rejects.toMatchObject({ status: 401 })
  expect(avisar).toHaveBeenCalledTimes(2)
})
