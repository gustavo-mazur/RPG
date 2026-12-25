import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { alerts, expect, test, type Api, type Ficha } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit } from './support/sheets'

/**
 * A moldura da ficha nova, Anotações, Perfil e Compartilhar, no computador (1919 × 909) e no celular (390 × 844).
 * Com `E2E_CAPTURAS=<pasta>`, guarda uma imagem de cada situação medida.
 */
test.beforeEach(async ({ page }, info) => {
  test.setTimeout(150_000)
  await page.setViewportSize(info.project.name === 'celular' ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  await page.goto('/personagens', { timeout: 60_000 })
  await expect(titulo(page, 'Personagens').first()).toBeVisible({ timeout: 30_000 })
})

const LONGO = 'Maximiliana Vasconcelos de Albuquerque e Sá Figueiredo Montenegro'
const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
const aba = (page: Page, nome: string) => page.getByRole('navigation', { name: 'Abas da ficha' }).getByRole('button', { name: nome })
const popup = (page: Page, nome: string) => page.getByRole('dialog', { name: nome })
const aviso = (page: Page, texto: string | RegExp) => alerts(page).filter({ hasText: texto })

async function abrir(page: Page, id: string, qual = 'jogar', nome = 'Jogar') {
  await page.goto(`/ficha/${id}?aba=${qual}`, { timeout: 60_000 })
  await expect(titulo(page, nome)).toBeVisible({ timeout: 40_000 })
}
/** Nada passa da janela, nem fica cortado: mede a página e as peças de texto da tela. */
async function medir(page: Page, projeto: string, nome: string) {
  await page.waitForLoadState('networkidle')
  // As peças assentam antes da foto.
  await page.waitForTimeout(700)
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `${nome}-${projeto}.png`), fullPage: projeto === 'celular' && !await page.locator('dialog[open]').count() })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, nome + ': rolagem lateral').toBeNull()
  if (projeto !== 'celular') expect.soft(baixo, nome + ': rolagem vertical').toBeNull()
  const fora = await page.evaluate(() => [...document.querySelectorAll('.conta-topo > *, .conta-aviso > *, .dv-topo-lado > *, .dv-topo-aba, dialog[open] *')].filter(e => {
    const c = e.getBoundingClientRect()
    return c.width > 1 && c.height > 1 && (c.left < -1 || c.right > innerWidth + 1)
  }).map(e => e.className))
  expect.soft(fora, nome + ': fora da janela').toEqual([])
}
const semRede = /ERR_FAILED|ERR_INTERNET_DISCONNECTED/

test.describe('moldura', () => {
  test('as seis abas cabem, com nome longo, e a barra leva aos popups', async ({ page, api }, info) => {
    const ficha = await api.ready(recruit(LONGO))
    await api.act(ficha, { pv: 12 }, 'PV 17 → 12')
    await abrir(page, ficha.id)
    for (const nome of ['Personagem', 'Essência', 'Mochila', 'Perfil', 'Anotações', 'Jogar']) {
      await aba(page, nome).click()
      await expect(titulo(page, nome)).toBeVisible()
      await expect(aba(page, nome)).toHaveAttribute('aria-current', 'page')
      await medir(page, info.project.name, 'aba-' + nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())
    }
    await page.getByRole('button', { name: 'Histórico' }).click()
    await expect(popup(page, 'Histórico').getByText('PV 17 → 12')).toBeVisible()
    await expect(popup(page, 'Histórico').getByText('Criação concluída')).toBeVisible()
    await medir(page, info.project.name, 'historico')
    await page.keyboard.press('Escape')
    await expect(popup(page, 'Histórico')).toBeHidden()
  })

  test('desfazer pergunta antes, volta uma ação por vez e avisa quando acabou', async ({ page, api }, info) => {
    let ficha = await api.ready(recruit('Nivaldo'))
    ficha = await api.act(ficha, { pv: 12 }, 'PV 17 → 12')
    await api.act(ficha, { pv: 9 }, 'PV 12 → 9')
    await abrir(page, ficha.id)
    const barra = page.getByRole('banner').getByRole('button', { name: 'Desfazer' })
    await barra.click()
    await expect(popup(page, 'Desfazer?').getByText('PV 12 → 9')).toBeVisible()
    await medir(page, info.project.name, 'desfazer')
    await popup(page, 'Desfazer?').getByRole('button', { name: 'Cancelar' }).click()
    expect((await api.get(ficha.id)).sheet.pv).toBe(9)
    for (const [acao, pv] of [['PV 12 → 9', 12], ['PV 17 → 12', 17]] as const) {
      await barra.click()
      await expect(popup(page, 'Desfazer?').getByText(acao)).toBeVisible()
      await popup(page, 'Desfazer?').getByRole('button', { name: 'Desfazer' }).click()
      await expect.poll(async () => (await api.get(ficha.id)).sheet.pv).toBe(pv)
      await expect(popup(page, 'Desfazer?')).toBeHidden()
    }
    await barra.click()
    await expect(aviso(page, 'Nenhuma ação disponível para desfazer.')).toBeVisible()
    await medir(page, info.project.name, 'nada-a-desfazer')
  })

  test('pendências levam à aba onde se resolvem', async ({ page, api }, info) => {
    const ficha = await api.ready(recruit('Nivaldo'))
    const sheet = { ...ficha.sheet, name: '', trained: [] }
    await api.call('PATCH', '/characters/' + ficha.id, { revision: ficha.revision, operationId: crypto.randomUUID(), sheet })
    await abrir(page, ficha.id)
    await page.getByRole('button', { name: '2 pendências' }).click()
    await expect(popup(page, 'Pendências').getByText('Informe o nome do personagem.')).toBeVisible()
    await medir(page, info.project.name, 'pendencias')
    await popup(page, 'Pendências').getByRole('button', { name: 'Ir para Mochila' }).click()
    await expect(titulo(page, 'Mochila')).toBeVisible()
  })

  test('abrindo, sem rede, com erro, e de volta sozinha', async ({ page, api, guard }, info) => {
    guard.allow(semRede); guard.allow(/status of 503/)
    const ficha = await api.ready(recruit('Nivaldo'))
    const pedido = `**/api/characters/${ficha.id}`
    await page.route(pedido, rota => rota.fulfill({ status: 503, json: { message: 'Servidor indisponível. Tente novamente.' } }))
    await page.goto('/ficha/' + ficha.id)
    await expect(aviso(page, 'Servidor indisponível')).toHaveCount(1)
    await medir(page, info.project.name, 'ficha-erro')
    await page.unroute(pedido)
    await page.route(pedido, rota => rota.abort())
    await page.getByRole('button', { name: 'Tentar novamente' }).click()
    await expect(page.getByRole('heading', { name: 'Sem conexão' })).toBeVisible()
    await medir(page, info.project.name, 'ficha-sem-rede')
    await page.unroute(pedido)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect(titulo(page, 'Jogar')).toBeVisible()
  })

  test('sem rede: a mudança fica no aparelho, sair pergunta, e ela segue quando a rede volta', async ({ page, api, guard }, info) => {
    guard.allow(semRede)
    const ficha = await api.ready(recruit('Nivaldo'))
    await abrir(page, ficha.id, 'perfil', 'Perfil')
    await page.getByRole('button', { name: 'Editar' }).click()
    const pedido = `**/api/characters/${ficha.id}`
    await page.route(pedido, rota => rota.request().method() === 'PATCH' ? rota.abort() : rota.continue())
    await page.getByLabel('Motivação').fill('Tédio')
    await expect(aviso(page, 'Sem conexão. 1 alteração pendente, no aparelho.')).toBeVisible()
    await medir(page, info.project.name, 'salvamento-sem-rede')
    await page.getByRole('link', { name: 'Personagens' }).click()
    await expect(popup(page, 'Sair agora?')).toBeVisible()
    await medir(page, info.project.name, 'sair-com-pendencia')
    await popup(page, 'Sair agora?').getByRole('button', { name: 'Continuar aqui' }).click()
    await page.unroute(pedido)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect.poll(async () => (await api.get(ficha.id)).sheet.motivation).toBe('Tédio')
    await expect(aviso(page, 'Sem conexão')).toHaveCount(0)
    await page.getByRole('link', { name: 'Personagens' }).click()
    await expect(titulo(page, 'Personagens')).toBeVisible({ timeout: 40_000 })
  })

  test('mudança recusada: explica, tenta de novo e deixa voltar à do servidor', async ({ page, api, guard }, info) => {
    guard.allow(/status of 400/)
    const ficha = await api.ready(recruit('Nivaldo'))
    await abrir(page, ficha.id, 'perfil', 'Perfil')
    await page.getByRole('button', { name: 'Editar' }).click()
    await page.route(`**/api/characters/${ficha.id}`, rota => rota.request().method() === 'PATCH'
      ? rota.fulfill({ status: 400, json: { message: 'Dados inválidos.' } }) : rota.continue())
    await page.getByLabel('Motivação').fill('Tédio')
    await expect(aviso(page, 'Não salvou. Dados inválidos.')).toBeVisible()
    await medir(page, info.project.name, 'recusada')
    await page.getByRole('button', { name: 'Usar a do servidor' }).click()
    await popup(page, 'Usar a do servidor?').getByRole('button', { name: 'Usar a do servidor' }).click()
    await expect(page.getByLabel('Motivação')).toHaveValue('')
    await expect(alerts(page)).toHaveCount(0)
  })
})

test.describe('duas versões da ficha', () => {
  /** A ficha aberta com uma mudança daqui sobre uma revisão que outro aparelho já passou. */
  async function emConflito(page: Page, api: Api) {
    const ficha = await api.ready(recruit('Nivaldo'))
    await abrir(page, ficha.id, 'perfil', 'Perfil')
    await page.getByRole('button', { name: 'Editar' }).click()
    await api.act(ficha, { pv: 9, squad: 'Corvo' }, 'PV 17 → 9')
    await page.getByLabel('Motivação').fill('Tédio')
    await expect(page.getByRole('button', { name: 'Manter a minha versão' })).toBeVisible()
    return ficha
  }

  test('manter a minha mostra o que muda, grava, e Desfazer devolve a do servidor', async ({ page, api, guard }, info) => {
    guard.allow(/status of 409/)
    const ficha = await emConflito(page, api)
    await medir(page, info.project.name, 'conflito')
    await page.getByRole('button', { name: 'Manter a minha versão' }).click()
    const pergunta = popup(page, 'Manter a minha versão?')
    await expect(pergunta.getByRole('listitem').filter({ hasText: 'PV' })).toContainText('9 → 17')
    await expect(pergunta.getByRole('listitem').filter({ hasText: 'Esquadrão' })).toContainText('Corvo → vazio')
    await medir(page, info.project.name, 'conflito-manter-a-minha')
    const [copia] = await Promise.all([page.waitForEvent('download'), pergunta.getByRole('button', { name: 'Baixar a do servidor' }).click()])
    expect(copia.suggestedFilename()).toBe('ficha-servidor.json')
    await pergunta.getByRole('button', { name: 'Voltar' }).click()
    expect((await api.get(ficha.id)).sheet.pv).toBe(9)

    await page.getByRole('button', { name: 'Manter a minha versão' }).click()
    await pergunta.getByRole('button', { name: 'Manter a minha' }).click()
    await expect.poll(async () => (await api.get(ficha.id)).sheet).toMatchObject({ pv: 17, squad: '', motivation: 'Tédio' })
    expect((await api.history(ficha.id))[0]).toMatchObject({ action: 'Mantida a versão deste aparelho', canUndo: true })
    await page.getByRole('banner').getByRole('button', { name: 'Desfazer' }).click()
    await popup(page, 'Desfazer?').getByRole('button', { name: 'Desfazer' }).click()
    await expect.poll(async () => (await api.get(ficha.id)).sheet).toMatchObject({ pv: 9, squad: 'Corvo', motivation: '' })
  })

  test('usar a do servidor mostra o que se perde, e as anotações continuam em uso', async ({ page, api, guard }, info) => {
    guard.allow(/status of 409/)
    const ficha = await emConflito(page, api)
    await aba(page, 'Anotações').click()
    await expect(aviso(page, 'Escolha a versão em outra aba')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Nova nota' })).toBeVisible()
    await aba(page, 'Perfil').click()
    await page.getByRole('button', { name: 'Usar a do servidor' }).click()
    const pergunta = popup(page, 'Usar a do servidor?')
    await expect(pergunta.getByRole('listitem').filter({ hasText: 'Motivação' })).toContainText('Tédio → vazio')
    await medir(page, info.project.name, 'conflito-usar-a-do-servidor')
    await pergunta.getByRole('button', { name: 'Usar a do servidor' }).click()
    await expect(page.getByText('Corvo', { exact: true })).toBeVisible()
    expect((await api.get(ficha.id)).sheet).toMatchObject({ pv: 9, motivation: '' })
  })
})

test('edição aberta: avisa em outra aba, ao sair e ao voltar no navegador', async ({ page, api }, info) => {
  const ficha = await api.ready(recruit('Nivaldo'))
  await page.getByRole('navigation', { name: 'Áreas' }).waitFor()
  await abrir(page, ficha.id)
  // Nenhuma aba pronta abre uma edição ainda: o teste a abre pela sessão, achada na árvore do React.
  const editar = () => page.evaluate(() => {
    const no = document.querySelector('.ficha')!
    let fibra = (no as unknown as Record<string, any>)[Object.keys(no).find(k => k.startsWith('__reactFiber$'))!]
    while (fibra && !fibra.memoizedProps?.value?.sessao) fibra = fibra.return
    const { sessao } = fibra.memoizedProps.value
    sessao.previa.abrir('attributes')
    const { ficha } = sessao.estado()
    sessao.previa.mudar({ ...ficha, attributes: { ...ficha.attributes, brio: 2 } })
  })
  await editar()
  await expect(aviso(page, 'Há uma edição sem salvar em Personagem.')).toBeVisible()
  await medir(page, info.project.name, 'edicao-aberta')
  await page.goBack()
  const pergunta = popup(page, 'Sair sem salvar?')
  await expect(pergunta).toBeVisible()
  await medir(page, info.project.name, 'sair-com-edicao')
  await pergunta.getByRole('button', { name: 'Continuar aqui' }).click()
  await expect(titulo(page, 'Jogar')).toBeVisible()
  await expect(pergunta).toBeHidden()
  await page.goBack()
  await expect(pergunta).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Personagens' }).click()
  await pergunta.getByRole('button', { name: 'Sair sem salvar' }).click()
  await expect(titulo(page, 'Personagens')).toBeVisible({ timeout: 40_000 })
  expect((await api.get(ficha.id)).revision).toBe(ficha.revision)
})

type Nota = { id: string; title: string; body: string; areaId: string | null; pinned: boolean; revision: number }
type Area = { id: string; name: string }
const notasDe = (api: Api, ficha: Ficha) => api.call<Nota[]>('GET', `/characters/${ficha.id}/notes`)
const areasDe = (api: Api, ficha: Ficha) => api.call<Area[]>('GET', `/characters/${ficha.id}/note-areas`)
const criar = (api: Api, ficha: Ficha, dados: Partial<Nota>) =>
  api.call<Nota>('POST', `/characters/${ficha.id}/notes`, { id: crypto.randomUUID(), title: '', body: '', ...dados })
/** Uma área do fichário, pelo começo do nome: o total vem depois dele. */
const area = (page: Page, nome: string) => page.getByRole('navigation', { name: 'Áreas de anotação' }).getByRole('button', { name: new RegExp('^' + nome) })
/** No celular a folha cobre a lista: volta a ela. */
const aLista = async (page: Page, projeto: string) => { if (projeto === 'celular') await page.getByRole('button', { name: '‹ Notas' }).click() }

test.describe('anotações', () => {
  test('áreas, nota nova, fixada, busca e exclusão', async ({ page, api }, info) => {
    const projeto = info.project.name
    const ficha = await api.ready(recruit('Nivaldo'))
    await abrir(page, ficha.id, 'anotacoes', 'Anotações')
    for (const nome of ['Todas', 'Sessões', 'Pessoas', 'Lugares', 'Pistas', 'Pendências']) await expect(area(page, nome)).toBeVisible()
    await area(page, 'Lugares').click()
    await page.getByRole('button', { name: 'Nova nota' }).click()
    await page.getByRole('textbox', { name: 'Título' }).fill('Setor 4')
    await page.getByRole('textbox', { name: 'Texto da nota' }).fill('Corredor comprido, luz fria.')
    await expect(page.getByText('Texto salvo')).toBeVisible()
    const lugares = (await areasDe(api, ficha)).find(a => a.name === 'Lugares')!
    await expect.poll(() => notasDe(api, ficha)).toMatchObject([{ title: 'Setor 4', body: 'Corredor comprido, luz fria.', areaId: lugares.id }])

    for (let i = 1; i <= 8; i++) await criar(api, ficha, { title: 'Sessão ' + i, body: 'O elevador parou sozinho em um andar que não existe no painel. '.repeat(12) })
    await abrir(page, ficha.id, 'anotacoes', 'Anotações')
    const lista = page.getByRole('list', { name: 'Notas' }).getByRole('listitem')
    await expect(lista).toHaveCount(9)
    await lista.filter({ hasText: 'Setor 4' }).getByRole('button').click()
    await page.getByRole('button', { name: 'Fixar' }).click()
    await expect.poll(async () => (await notasDe(api, ficha)).find(n => n.pinned)?.title).toBe('Setor 4')
    await medir(page, projeto, 'anotacoes-nota')
    await aLista(page, projeto)
    await expect(lista.first()).toContainText('Setor 4')
    await medir(page, projeto, 'anotacoes-lista')
    await page.getByLabel('Buscar nas anotações').fill('corredor')
    await expect(lista).toHaveCount(1)
    await page.getByLabel('Buscar nas anotações').fill('')

    // Criar, renomear e excluir área. As notas dela continuam em Todas.
    await page.getByRole('button', { name: 'Nova área' }).click()
    await page.getByLabel('Nome da área').fill('Rumores')
    await page.keyboard.press('Enter')
    await expect(area(page, 'Rumores')).toHaveAttribute('aria-pressed', 'true')
    await area(page, 'Lugares').click()
    await page.getByRole('button', { name: 'Renomear a área Lugares' }).click()
    await page.getByLabel('Nome da área').fill('Setores')
    await page.keyboard.press('Enter')
    await expect.poll(async () => (await areasDe(api, ficha)).map(a => a.name)).toEqual(['Sessões', 'Pessoas', 'Setores', 'Pistas', 'Pendências', 'Rumores'])
    await page.getByRole('button', { name: 'Excluir a área Setores' }).click()
    await expect(popup(page, 'Excluir área?')).toContainText('A anotação dela continua em “Todas”.')
    await medir(page, projeto, 'anotacoes-excluir-area')
    await popup(page, 'Excluir área?').getByRole('button', { name: 'Excluir' }).click()
    await expect(area(page, 'Todas')).toHaveAttribute('aria-pressed', 'true')
    await expect(area(page, 'Setores')).toHaveCount(0)
    await expect(lista.filter({ hasText: 'Setor 4' })).toBeVisible()

    await lista.filter({ hasText: 'Setor 4' }).getByRole('button').click()
    await page.getByRole('button', { name: 'Excluir', exact: true }).click()
    await page.getByRole('alertdialog', { name: 'Excluir esta anotação?' }).getByRole('button', { name: 'Excluir' }).click()
    await expect.poll(async () => (await notasDe(api, ficha)).length).toBe(8)
    await expect(lista.filter({ hasText: 'Setor 4' })).toHaveCount(0)
  })

  test('área excluída em outro aparelho: o texto é salvo sem ela', async ({ page, api, guard }, info) => {
    guard.allow(/status of 400/)
    const ficha = await api.ready(recruit('Nivaldo'))
    const pistas = (await areasDe(api, ficha)).find(a => a.name === 'Pistas')!
    await criar(api, ficha, { title: 'Escudo', areaId: pistas.id })
    await abrir(page, ficha.id, 'anotacoes', 'Anotações')
    await page.getByRole('list', { name: 'Notas' }).getByRole('button', { name: 'Escudo' }).click()
    await api.call('DELETE', `/characters/${ficha.id}/note-areas/${pistas.id}`)
    await page.getByRole('textbox', { name: 'Texto da nota' }).fill('Quebrado por dentro.')
    await expect(aviso(page, 'O texto foi salvo em “Todas”')).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Texto da nota' })).toHaveValue('Quebrado por dentro.')
    await medir(page, info.project.name, 'anotacoes-area-perdida')
    expect(await notasDe(api, ficha)).toMatchObject([{ body: 'Quebrado por dentro.', areaId: null }])
    await aLista(page, info.project.name)
    await expect(area(page, 'Pistas')).toHaveCount(0)
  })

  test('texto mudado em outro aparelho dá a escolha, e nota excluída lá volta com o texto', async ({ page, api, guard }, info) => {
    guard.allow(/status of (404|409)/)
    const ficha = await api.ready(recruit('Nivaldo'))
    const nota = await criar(api, ficha, { title: 'Irene', body: 'Cobriu minha ronda.' })
    await abrir(page, ficha.id, 'anotacoes', 'Anotações')
    await page.getByRole('list', { name: 'Notas' }).getByRole('button', { name: 'Irene' }).click()
    await api.call('PATCH', `/characters/${ficha.id}/notes/${nota.id}`, { revision: 0, title: 'Irene', body: 'Do outro aparelho.' })
    await page.getByRole('textbox', { name: 'Texto da nota' }).fill('Daqui.')
    await expect(aviso(page, 'A nota “Irene” mudou em outro aparelho.')).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Texto da nota' })).toHaveValue('Daqui.')
    await medir(page, info.project.name, 'anotacoes-conflito')
    await page.getByRole('button', { name: 'Usar o salvo' }).click()
    await expect(page.getByRole('textbox', { name: 'Texto da nota' })).toHaveValue('Do outro aparelho.')

    await api.call('DELETE', `/characters/${ficha.id}/notes/${nota.id}`)
    await page.getByRole('textbox', { name: 'Texto da nota' }).fill('Não me perca.')
    await expect.poll(() => notasDe(api, ficha)).toMatchObject([{ id: nota.id, body: 'Não me perca.' }])
  })

  test('rascunho sem rede sobrevive a recarregar, mesmo com outra nota aberta', async ({ page, api, guard }) => {
    guard.allow(semRede)
    const ficha = await api.ready(recruit('Nivaldo'))
    await criar(api, ficha, { title: 'Antiga' })
    await criar(api, ficha, { title: 'Nova' })
    await abrir(page, ficha.id, 'anotacoes', 'Anotações')
    const pedido = `**/api/characters/${ficha.id}/notes/*`
    await page.route(pedido, rota => rota.abort())
    await page.getByRole('list', { name: 'Notas' }).getByRole('button', { name: 'Antiga' }).click()
    await page.getByRole('textbox', { name: 'Texto da nota' }).fill('Escrito sem rede.')
    await expect(page.getByText('Só neste aparelho')).toBeVisible()
    await page.unroute(pedido)
    await page.route(pedido, rota => rota.continue())
    await page.reload()
    await expect(titulo(page, 'Anotações')).toBeVisible()
    await expect.poll(async () => (await notasDe(api, ficha)).find(n => n.title === 'Antiga')?.body).toBe('Escrito sem rede.')
  })
})

test.describe('perfil', () => {
  /** Uma imagem de verdade, desenhada no navegador. */
  const imagem = async (page: Page) => Buffer.from(await page.evaluate(() => {
    const tela = Object.assign(document.createElement('canvas'), { width: 600, height: 800 }), c = tela.getContext('2d')!
    c.fillStyle = '#3f6568'; c.fillRect(0, 0, 600, 800)
    c.fillStyle = '#edebde'; c.beginPath(); c.arc(300, 300, 150, 0, 7); c.fill(); c.fillRect(120, 480, 360, 320)
    return tela.toDataURL('image/png').split(',')[1]
  }), 'base64')

  test('campos, textos longos, imagem, enquadramento e remoção', async ({ page, api }, info) => {
    const ficha = await api.ready(recruit('Nivaldo Epaminondas'))
    await abrir(page, ficha.id, 'perfil', 'Perfil')
    await page.getByRole('button', { name: 'Editar' }).click()
    await page.getByLabel('Nome', { exact: true }).fill('Nivaldo E.')
    await page.getByLabel('Esquadrão').fill('Corvo')
    await page.getByLabel('Motivação').fill('Tédio')
    await page.getByLabel('Descrição').fill('Alto, sempre com o mesmo casaco. '.repeat(30))
    await page.getByLabel('História').fill('Alistou-se porque nada mais prendia sua atenção. '.repeat(30))
    await medir(page, info.project.name, 'perfil-editando')
    await expect.poll(async () => (await api.get(ficha.id)).sheet).toMatchObject({ name: 'Nivaldo E.', squad: 'Corvo', motivation: 'Tédio' })
    await expect.poll(async () => (await api.call<{ history: string }>('GET', `/characters/${ficha.id}/profile`)).history).toContain('Alistou-se')

    await page.locator('input[type=file]').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: await imagem(page) })
    await expect(page.getByRole('img', { name: 'Retrato de Nivaldo E.' })).toBeVisible()
    await page.getByRole('button', { name: 'Enquadrar' }).click()
    await page.getByRole('button', { name: 'Aproximar a foto' }).click()
    await medir(page, info.project.name, 'perfil-enquadrando')
    await page.getByRole('button', { name: 'Salvar' }).click()
    const retrato = async () => (await api.call<{ portrait: { crop: { zoom: number } } | null }>('GET', `/characters/${ficha.id}/profile`)).portrait
    await expect.poll(async () => (await retrato())?.crop.zoom).toBe(1.2)
    await page.getByRole('button', { name: 'Concluir' }).click()
    await medir(page, info.project.name, 'perfil-completo')
    await page.getByRole('button', { name: 'Editar' }).click()
    await page.getByRole('button', { name: 'Remover imagem' }).click()
    await popup(page, 'Remover a imagem?').getByRole('button', { name: 'Remover' }).click()
    await expect.poll(retrato).toBeNull()
    await expect(page.getByRole('button', { name: 'Escolher imagem' })).toBeVisible()
  })

  test('arquivo que não é imagem explica, e texto mudado em outro aparelho dá a escolha', async ({ page, api, guard }, info) => {
    guard.allow(/status of 409/)
    const ficha = await api.ready(recruit('Nivaldo'))
    await abrir(page, ficha.id, 'perfil', 'Perfil')
    await page.locator('input[type=file]').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('nada') })
    await expect(aviso(page, 'Use JPG, PNG ou WebP.')).toBeVisible()
    await page.getByRole('button', { name: 'Fechar' }).click()
    await api.call('PATCH', `/characters/${ficha.id}/profile`, { revision: 0, description: 'De lá', history: '' })
    await page.getByRole('button', { name: 'Editar' }).click()
    await page.getByLabel('Descrição').fill('Daqui')
    await expect(aviso(page, 'O texto do Perfil mudou em outro aparelho.')).toBeVisible()
    await expect(page.getByLabel('Descrição')).toHaveValue('Daqui')
    await medir(page, info.project.name, 'perfil-conflito')
    await page.getByRole('button', { name: 'Usar o salvo' }).click()
    await expect(page.getByLabel('Descrição')).toHaveValue('De lá')
  })
})

test('nova nota com a rede lenta: nada do que se digita vai para a nota anterior', async ({ page, api }) => {
  const ficha = await api.ready(recruit('Nivaldo'))
  await criar(api, ficha, { title: 'Sessão 1', body: 'O elevador parou.' })
  await abrir(page, ficha.id, 'anotacoes', 'Anotações')
  await expect(page.getByRole('list', { name: 'Notas' }).getByRole('listitem')).toHaveCount(1)
  let soltar = () => {}
  const espera = new Promise<void>(ok => { soltar = ok })
  await page.route(`**/api/characters/${ficha.id}/notes`, async rota => { if (rota.request().method() === 'POST') await espera; await rota.continue() })
  await page.getByRole('button', { name: 'Nova nota' }).click()
  await expect(page.getByText('Abrindo a nota nova…')).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Título' })).toHaveCount(0)
  await page.keyboard.type('Setor 4')
  soltar()
  await page.getByRole('textbox', { name: 'Título' }).fill('Setor 4')
  await page.getByRole('textbox', { name: 'Texto da nota' }).fill('Luz fria.')
  await expect.poll(async () => (await notasDe(api, ficha)).map(n => n.title + ': ' + n.body).sort()).toEqual(['Sessão 1: O elevador parou.', 'Setor 4: Luz fria.'])
})

test('compartilhar: criar, copiar, abrir, avisar no Perfil e revogar', async ({ page, api, context, guard }, info) => {
  guard.allow(/status of (404|503)/)
  const projeto = info.project.name
  const ficha = await api.ready(recruit('Nivaldo'))
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await abrir(page, ficha.id, 'perfil', 'Perfil')
  await page.getByRole('button', { name: 'Compartilhar' }).click()
  await expect(titulo(page, 'Compartilhar')).toBeVisible()
  await medir(page, projeto, 'compartilhar-vazio')
  const pedido = `**/api/characters/${ficha.id}/shares`
  await page.route(pedido, rota => rota.fulfill({ status: 503, json: { message: 'Servidor indisponível.' } }))
  await page.getByRole('button', { name: 'Criar link' }).click()
  await expect(page.getByText('O link não foi criado. Servidor indisponível.')).toBeVisible()
  await page.unroute(pedido)
  await page.getByRole('button', { name: 'Criar link' }).click()
  await expect(page.getByLabel('Link de leitura', { exact: true })).toHaveValue(/ler[#=]/)
  await page.getByRole('button', { name: 'Copiar' }).click()
  await expect(page.getByText('Link copiado.')).toBeVisible()
  const url = await page.evaluate(() => navigator.clipboard.readText())
  expect(url).toBe(await page.getByLabel('Link de leitura', { exact: true }).inputValue())
  await medir(page, projeto, 'compartilhar-link')

  await page.goBack()
  await expect(titulo(page, 'Perfil')).toBeVisible()
  await expect(page.getByText('Quem tem o link de leitura vê este Perfil')).toBeVisible()
  await medir(page, projeto, 'perfil-com-link')
  await page.getByRole('button', { name: 'Ver links' }).click()
  // Voltar à ficha não perde o endereço: ele vale enquanto a ficha está aberta.
  await expect(page.getByLabel('Link de leitura', { exact: true })).toHaveValue(url)
  const [leitura] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: 'Abrir a leitura' }).click()])
  await expect(leitura.getByRole('heading', { level: 1, name: 'Jogar' })).toBeVisible({ timeout: 40_000 })
  await expect(leitura.getByText('Nivaldo').filter({ visible: true }).first()).toBeVisible()
  await leitura.close()
  await page.getByRole('button', { name: /^Revogar/ }).click()
  await page.getByRole('button', { name: /^Confirmar: revogar/ }).click()
  await expect.poll(async () => (await api.call<unknown[]>('GET', `/characters/${ficha.id}/shares`)).length).toBe(0)
  await expect(page.getByLabel('Links ativos: 0')).toBeVisible()
  await page.getByRole('button', { name: 'Voltar à ficha' }).click()
  await expect(titulo(page, 'Perfil')).toBeVisible()
  await expect(page.getByText('Quem tem o link de leitura vê este Perfil')).toHaveCount(0)
})
