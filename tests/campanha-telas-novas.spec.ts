import { join } from 'node:path'
import type { Browser, Page, PlaywrightWorkerArgs } from '@playwright/test'
import { alerts, Api, createAccount, expect, test } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit } from './support/sheets'

/**
 * `/campanhas/[id]` do site novo, com duas contas: o mestre e o jogador. No computador (1919 × 909) e no celular (390 × 844).
 * Com `FOTOS`, guarda as capturas nessa pasta.
 */
const LONGA = 'O andar que não existe e a madrugada interminável do Hospital Santa Efigênia'
const LONGO = 'Maria Antônia das Neves Cavalcanti de Albuquerque e Sá'
/** JPEG de 1 × 1. */
const pixel = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k='
type Campanha = { id: string; code: string }
type Conta = { api: Api; page: Page }

test.beforeEach(async ({ page }) => {
  test.setTimeout(180_000)
  await page.goto('/campanhas', { timeout: 60_000 })
  await expect.poll(async () => new URL(page.url()).pathname === '/' || await page.getByRole('heading', { level: 1, name: 'Campanhas' }).count() > 0, { timeout: 30_000 }).toBe(true)
  test.skip(new URL(page.url()).pathname === '/', 'telas novas ainda não trocadas neste endereço')
})

const tamanho = (celular: boolean) => celular ? { width: 390, height: 844 } : { width: 1919, height: 909 }
const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome })
const janela = (page: Page, nome: string) => page.getByRole('dialog', { name: nome })
const chegar = (page: Page, onde: string) => page.waitForURL(url => url.pathname + url.search === onde, { timeout: 40_000 })

async function apiDe(playwright: PlaywrightWorkerArgs['playwright'], baseURL: string, rotulo: string) {
  const { state } = await createAccount(playwright, baseURL, rotulo)
  return { state, api: new Api(await playwright.request.newContext({ baseURL, storageState: state })) }
}
async function conta(browser: Browser, playwright: PlaywrightWorkerArgs['playwright'], baseURL: string, rotulo: string, celular: boolean): Promise<Conta> {
  const { state, api } = await apiDe(playwright, baseURL, rotulo)
  const contexto = await browser.newContext({ baseURL, storageState: state, viewport: tamanho(celular), isMobile: celular, hasTouch: celular, locale: 'pt-BR', serviceWorkers: 'block' })
  return { api, page: await contexto.newPage() }
}
async function criar(api: Api, name = LONGA): Promise<Campanha> {
  const { id } = await api.call<{ id: string }>('POST', '/campaigns', { name })
  return api.call<Campanha>('GET', '/campaigns/' + id)
}
const entrar = (api: Api, { code }: Campanha) => api.call('POST', '/campaigns/join', { code })
async function levar(api: Api, { id }: Campanha, nome: string, mais: object = {}) {
  const ficha = await api.ready({ ...recruit(nome), ...mais })
  await api.call('POST', `/characters/${ficha.id}/portrait`, { image: pixel, thumb: pixel, crop: { x: 0, y: 0, zoom: 1 } })
  await api.call('POST', `/campaigns/${id}/characters`, { characterId: ficha.id })
  return ficha
}
async function semSobra(page: Page, celular: boolean) {
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, 'rolagem lateral').toBeNull()
  if (!celular) expect.soft(baixo, 'rolagem vertical').toBeNull()
}
const foto = async (page: Page, nome: string, celular: boolean) => {
  if (process.env.FOTOS) await page.screenshot({ path: join(process.env.FOTOS, `${nome}-${celular ? 'celular' : 'pc'}.png`), fullPage: celular })
}

test('mestre: painel vazio, cheio, atualização e abrir a ficha', async ({ browser, playwright, baseURL }, info) => {
  const celular = info.project.name === 'celular'
  const mestre = await conta(browser, playwright, baseURL!, 'mestre', celular), { page } = mestre
  const campanha = await criar(mestre.api)
  await page.goto('/campanhas/' + campanha.id)
  await expect(titulo(page, LONGA)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ninguém entrou ainda' })).toBeVisible()
  await semSobra(page, celular)

  const ana = await apiDe(playwright, baseURL!, 'ana')
  await entrar(ana.api, campanha)
  const condicoes = ['Sangrando muito', 'Atordoado', 'Caído'].map((name, i) => ({ id: 'c' + i, name, description: '', origin: 'Cena', target: 'defense', value: 0, duration: 'manual', remaining: 0 }))
  const irene = await levar(ana.api, campanha, 'Irene', { player: 'Ana' })
  await ana.api.act(await ana.api.get(irene.id), { conditions: condicoes }, 'Condições')
  await levar(ana.api, campanha, LONGO)
  const rascunho = await ana.api.draft(recruit('Tomé'))
  await ana.api.call('POST', `/campaigns/${campanha.id}/characters`, { characterId: rascunho.id })
  const bia = await apiDe(playwright, baseURL!, 'bia')
  await entrar(bia.api, campanha)

  // Sozinho, ao voltar para a aba: uma requisição, e as miniaturas não são pedidas de novo.
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
  const cartoes = page.getByRole('list', { name: 'Personagens' })
  const cartao = cartoes.getByRole('article', { name: 'Irene', exact: true })
  await expect(cartao).toContainText('17')
  await expect(cartao.getByRole('list', { name: 'Condições' })).toContainText('Sangrando muito')
  await expect(cartoes.getByRole('article', { name: 'Tomé, em criação' })).toBeVisible()
  await expect(cartoes.getByRole('article', { name: /Jogadora bia, sem ficha/ })).toBeVisible()
  await semSobra(page, celular)
  await foto(page, 'mestre', celular)

  for (let i = 0; i < 9; i++) await levar(bia.api, campanha, 'Recruta ' + i)
  for (let i = 0; i < 4; i++) await entrar((await apiDe(playwright, baseURL!, 'extra' + i)).api, campanha)
  await page.reload()
  await expect(cartoes.getByRole('article')).toHaveCount(16)
  await semSobra(page, celular)
  await cartoes.getByRole('article').last().scrollIntoViewIfNeeded()
  await expect(cartoes.getByRole('article').last()).toBeInViewport()
  const ultimo = page.getByRole('button', { name: 'Remover Jogadora extra3' })
  await ultimo.scrollIntoViewIfNeeded()
  await expect(ultimo).toBeInViewport()
  await foto(page, 'mestre-cheio', celular)

  await cartao.getByRole('button', { name: 'Irene' }).click()
  await chegar(page, `/campanhas/${campanha.id}/ficha/${irene.id}`)
  await page.context().close()
})

test('mestre: consulta a cada 30 segundos, e só com a aba visível', async ({ browser, playwright, baseURL }, info) => {
  const { api, page } = await conta(browser, playwright, baseURL!, 'relogio', info.project.name === 'celular')
  const campanha = await criar(api)
  const jogador = await apiDe(playwright, baseURL!, 'lia')
  await entrar(jogador.api, campanha)
  await levar(jogador.api, campanha, 'Lia')
  await page.clock.install()
  let pedidos = 0, imagens = 0
  page.on('request', r => {
    const { pathname } = new URL(r.url())
    if (pathname === '/api/campaigns/' + campanha.id) pedidos++
    if (pathname.includes('/portrait/')) imagens++
  })
  await page.goto('/campanhas/' + campanha.id)
  await expect(page.getByRole('article', { name: 'Lia', exact: true })).toBeVisible()
  const antes = pedidos, fotos = imagens
  await page.clock.runFor(29_000)
  expect(pedidos).toBe(antes)
  await page.clock.runFor(2_000)
  await expect.poll(() => pedidos).toBe(antes + 1)
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange', { bubbles: true }))
  })
  await page.clock.runFor(95_000)
  expect(pedidos).toBe(antes + 1)
  expect(imagens).toBe(fotos)
  await page.context().close()
})

test('mestre: copiar e trocar o convite, renomear, remover jogador e excluir', async ({ browser, playwright, baseURL }, info) => {
  const celular = info.project.name === 'celular'
  const { api, page } = await conta(browser, playwright, baseURL!, 'dona', celular)
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  const campanha = await criar(api, 'Turno da madrugada')
  const jogador = await conta(browser, playwright, baseURL!, 'saindo', celular)
  await entrar(jogador.api, campanha)
  const ficha = await levar(jogador.api, campanha, 'Olga')
  await page.goto('/campanhas/' + campanha.id)
  const convite = page.getByRole('region', { name: 'Convite' }).first()
  const copiado = () => page.evaluate(() => navigator.clipboard.readText())
  const codigoAtual = async () => (await api.call<Campanha>('GET', '/campaigns/' + campanha.id)).code

  await convite.getByRole('button', { name: 'Copiar código' }).click()
  await expect(convite.getByText('Código copiado.')).toBeVisible()
  expect(await copiado()).toBe(campanha.code)
  await convite.getByRole('button', { name: 'Copiar link' }).click()
  await expect(convite.getByText('Link copiado.')).toBeVisible()
  expect(await copiado()).toBe(new URL('/convite/' + campanha.code, page.url()).href)

  // Cancelar não troca.
  await convite.getByRole('button', { name: 'Trocar convite' }).click()
  await janela(page, 'Trocar o convite?').getByRole('button', { name: 'Cancelar' }).click()
  await expect(janela(page, 'Trocar o convite?')).toBeHidden()
  expect(await codigoAtual()).toBe(campanha.code)
  await convite.getByRole('button', { name: 'Trocar convite' }).click()
  await janela(page, 'Trocar o convite?').getByRole('button', { name: 'Trocar', exact: true }).click()
  await expect.poll(codigoAtual).not.toBe(campanha.code)
  const novo = await codigoAtual()
  await expect(convite).toContainText(novo.slice(0, 4) + novo.slice(4))

  await page.getByRole('button', { name: 'Renomear' }).click()
  const campo = janela(page, 'Renomear campanha').getByLabel('Nome da campanha')
  await expect(campo).toHaveValue('Turno da madrugada')
  await campo.fill('  ')
  await campo.press('Enter')
  await expect(page.getByText('Informe o nome da campanha.')).toBeVisible()
  await campo.fill('Poço de Sal')
  await janela(page, 'Renomear campanha').getByRole('button', { name: 'Salvar' }).click()
  await expect(titulo(page, 'Poço de Sal')).toBeVisible()
  await expect(janela(page, 'Renomear campanha')).toBeHidden()

  // O removido perde o acesso na hora em que tenta algo, e a ficha continua dele.
  await jogador.page.goto('/campanhas/' + campanha.id)
  await expect(jogador.page.getByRole('button', { name: 'Retirar Olga' })).toBeVisible()
  await page.getByRole('button', { name: 'Remover Jogadora saindo' }).click()
  await janela(page, 'Remover Jogadora saindo?').getByRole('button', { name: 'Remover' }).click()
  await expect(page.getByRole('heading', { name: 'Ninguém entrou ainda' })).toBeVisible()
  await expect.poll(codigoAtual).not.toBe(novo)
  await jogador.page.getByRole('button', { name: 'Retirar Olga' }).click()
  await janela(jogador.page, 'Retirar da campanha?').getByRole('button', { name: 'Retirar' }).click()
  await expect(jogador.page.getByRole('heading', { name: 'Campanha indisponível' })).toBeVisible()
  await expect(jogador.page.getByText('Olga')).toHaveCount(0)
  await semSobra(jogador.page, celular)
  expect((await jogador.api.get(ficha.id)).id).toBe(ficha.id)

  await page.getByRole('button', { name: 'Excluir campanha' }).click()
  await janela(page, 'Excluir a campanha?').getByRole('button', { name: 'Excluir' }).click()
  await chegar(page, '/campanhas')
  await expect(page.getByRole('heading', { name: 'Nenhuma campanha ainda' })).toBeVisible()
  expect(await api.call<unknown[]>('GET', '/campaigns')).toHaveLength(0)
  await page.goto('/campanhas/' + campanha.id)
  await expect(page.getByRole('heading', { name: 'Campanha indisponível' })).toBeVisible()
  await page.context().close(); await jogador.page.context().close()
})

test('jogador: levar, trocar, abrir, retirar e sair', async ({ browser, playwright, baseURL }, info) => {
  const celular = info.project.name === 'celular'
  const mestre = await apiDe(playwright, baseURL!, 'mestre')
  const campanha = await criar(mestre.api, 'Poço de Sal'), outra = await criar(mestre.api, 'Outra mesa')
  const { api, page } = await conta(browser, playwright, baseURL!, 'duda', celular)
  await entrar(api, campanha); await entrar(api, outra)
  await page.goto('/campanhas/' + campanha.id)
  await expect(page.getByText('Você ainda não tem ficha para levar.')).toBeVisible()
  await expect(page.getByText('Nenhum colega levou personagem ainda.')).toBeVisible()
  await semSobra(page, celular)

  const nivaldo = await api.ready(recruit('Nivaldo')), rascunho = await api.draft(recruit('Samira'))
  await levar(api, outra, 'Presa')
  await page.reload()
  await page.getByRole('button', { name: 'Levar ficha' }).click()
  const levando = janela(page, 'Levar qual ficha?')
  await expect(levando.getByRole('radio', { name: /Presa/ })).toBeDisabled()
  await levando.getByText('Nivaldo').click()
  await levando.getByRole('button', { name: 'Escolher' }).click()
  await expect(page.getByRole('article', { name: 'Nivaldo' })).toBeVisible()
  const naMesa = async () => (await api.call<{ characters: { name: string }[] }>('GET', '/campaigns/' + campanha.id)).characters.map(c => c.name)
  expect(await naMesa()).toEqual(['Nivaldo'])

  await page.getByRole('button', { name: 'Trocar Nivaldo' }).click()
  const trocando = janela(page, 'Trocar por qual ficha?')
  await trocando.getByText('Samira').click()
  await trocando.getByRole('button', { name: 'Escolher' }).click()
  await expect(page.getByRole('article', { name: 'Samira' })).toContainText('Rascunho')
  await expect(page.getByRole('article', { name: 'Nivaldo' })).toHaveCount(0)
  expect(await naMesa()).toEqual(['Samira'])
  await page.getByRole('button', { name: 'Abrir a ficha de Samira' }).click()
  await chegar(page, `/ficha/${rascunho.id}/criacao?etapa=1`)

  await page.goto('/campanhas/' + campanha.id)
  await page.getByRole('button', { name: 'Levar outra ficha' }).click()
  await levando.getByText('Nivaldo').click()
  await levando.getByRole('button', { name: 'Escolher' }).click()
  await expect(page.getByRole('heading', { name: 'Suas fichas' })).toBeVisible()
  await semSobra(page, celular)
  await page.getByRole('button', { name: 'Retirar Samira' }).click()
  await janela(page, 'Retirar da campanha?').getByRole('button', { name: 'Retirar' }).click()
  await expect(page.getByRole('article', { name: 'Samira' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Abrir a ficha de Nivaldo' }).click()
  await chegar(page, '/ficha/' + nivaldo.id)

  // Recusado, avisa e fica; aceito, volta à lista sem a pasta.
  await page.goto('/campanhas/' + campanha.id)
  const sair = async () => {
    await page.getByRole('button', { name: 'Sair da campanha' }).click()
    await janela(page, 'Sair da campanha?').getByRole('button', { name: 'Sair', exact: true }).click()
  }
  await page.route('**/leave', rota => rota.fulfill({ status: 503, json: { message: 'Servidor indisponível. Tente novamente.' } }))
  await sair()
  await expect(alerts(page).filter({ hasText: 'Servidor indisponível' })).toBeVisible()
  await semSobra(page, celular)
  await page.unroute('**/leave')
  await sair()
  await chegar(page, '/campanhas')
  await expect(page.getByRole('article', { name: 'Campanha Outra mesa' })).toBeVisible()
  await expect(page.getByRole('article', { name: 'Campanha Poço de Sal' })).toHaveCount(0)
  expect((await api.get(nivaldo.id)).id).toBe(nivaldo.id)
  await page.context().close()
})

test('jogador: dos colegas só a miniatura, com 3, 9 e 14; e sem conexão', async ({ browser, playwright, baseURL }, info) => {
  const celular = info.project.name === 'celular'
  const mestre = await apiDe(playwright, baseURL!, 'mestre'), campanha = await criar(mestre.api)
  const { api, page } = await conta(browser, playwright, baseURL!, 'rafa', celular)
  await entrar(api, campanha)
  await levar(api, campanha, LONGO, { player: 'Rafa' })
  const grupo = page.getByRole('region', { name: 'Grupo' })
  const colega = await apiDe(playwright, baseURL!, 'colega')
  await entrar(colega.api, campanha)
  let feitas = 0
  for (const quantas of [3, 9, 14]) {
    for (; feitas < quantas; feitas++) await levar(colega.api, campanha, feitas ? 'Colega ' + feitas : LONGO, { player: 'Beatriz de Albuquerque Cavalcanti' })
    await page.goto('/campanhas/' + campanha.id)
    await expect(grupo.getByRole('article')).toHaveCount(quantas)
    await expect(page.getByRole('button', { name: 'Abrir a ficha de ' + LONGO })).toBeEnabled()
    await semSobra(page, celular)
    await foto(page, 'jogador-' + quantas, celular)
  }
  await expect(grupo.getByRole('button')).toHaveCount(0)
  await expect(grupo).not.toContainText(/PV|PE|Defesa|Sobrecarga/)
  await expect(page.getByRole('button', { name: /Renomear|Excluir|Remover|Copiar/ })).toHaveCount(0)

  const rota = '**/api/campaigns/' + campanha.id
  await page.route(rota, r => r.abort())
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sem conexão' })).toBeVisible()
  await semSobra(page, celular)
  await page.unroute(rota)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(grupo.getByRole('article')).toHaveCount(14)

  // Quem não participa não recebe nada.
  const fora = await conta(browser, playwright, baseURL!, 'fora', celular)
  await fora.page.goto('/campanhas/' + campanha.id)
  await expect(fora.page.getByRole('heading', { name: 'Campanha indisponível' })).toBeVisible()
  await expect(fora.page.getByText(LONGA)).toHaveCount(0)
  await page.context().close(); await fora.page.context().close()
})
