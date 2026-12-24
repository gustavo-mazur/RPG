import { randomUUID } from 'node:crypto'
import type { Page, PlaywrightWorkerArgs } from '@playwright/test'
import { Api, createAccount, expect, guestContext, openFicha, saved, test } from './support/fixtures'
import { recruit } from './support/sheets'

const tab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name, exact: true })
const cards = (page: Page) => page.getByRole('article')
const titles = (page: Page) => page.getByLabel('Título')
// Pelo papel: o rótulo de uma área já preenchida inclui o texto dela.
const text = (page: Page) => page.getByRole('textbox', { name: 'Texto', exact: true })
const create = (page: Page) => page.getByRole('button', { name: 'Nova anotação' })
const conflict = (page: Page) => page.getByText('Este texto mudou em outro aparelho')

type Note = { id: string; title: string; body: string; revision: number }
const notesOf = (api: Api, id: string) => api.call<Note[]>('GET', `/characters/${id}/notes`)
const bodyOf = async (api: Api, id: string) => (await notesOf(api, id))[0]?.body
const add = (api: Api, id: string, title: string, body = '') =>
  api.call<Note>('POST', `/characters/${id}/notes`, { id: randomUUID(), title, body })

async function openNotes(page: Page, id: string) {
  await openFicha(page, id)
  await tab(page, 'Anotações').tap()
  await expect(create(page)).toBeVisible()
}

test('criar duas notas e achar a certa por uma palavra sem acento', async ({ page, api }) => {
  const ficha = await api.ready()
  await openNotes(page, ficha.id)
  await expect(page.getByText('Só você vê estas anotações. O mestre não tem acesso.')).toBeVisible()
  await create(page).tap()
  await expect(cards(page)).toHaveCount(1)
  await titles(page).fill('Porto')
  await text(page).fill('A informação está no armazém.')
  await create(page).tap()
  await expect(cards(page)).toHaveCount(2)
  // A mais nova vem primeiro.
  await expect(titles(page).first()).toHaveValue('')
  await titles(page).first().fill('Contato')
  await text(page).first().fill('Encontro às sete.')
  await expect.poll(async () => (await notesOf(api, ficha.id)).map(n => n.title + ': ' + n.body))
    .toEqual(['Contato: Encontro às sete.', 'Porto: A informação está no armazém.'])

  await page.getByLabel('Buscar').fill('INFORMACAO')
  await expect(cards(page)).toHaveCount(1)
  await expect(titles(page)).toHaveValue('Porto')
  await page.getByLabel('Buscar').fill('nada disso')
  await expect(cards(page)).toHaveCount(0)
  await expect(page.getByText('Nenhuma anotação encontrada.')).toBeVisible()
  // Criar com uma busca aberta mostra a nota nova.
  await create(page).tap()
  await expect(cards(page)).toHaveCount(3)
  await expect(page.getByLabel('Buscar')).toHaveValue('')
  expect((await api.get(ficha.id)).revision).toBe(ficha.revision)
})

test('excluir pede confirmação', async ({ page, api }) => {
  const ficha = await api.ready()
  await add(api, ficha.id, 'Porto', 'Armazém.')
  await openNotes(page, ficha.id)
  const remove = page.getByRole('button', { name: 'Excluir anotação' })
  page.once('dialog', dialog => { void dialog.dismiss() })
  await remove.tap()
  await expect(cards(page)).toHaveCount(1)
  page.once('dialog', dialog => { void dialog.accept() })
  await remove.tap()
  await expect(cards(page)).toHaveCount(0)
  expect(await notesOf(api, ficha.id)).toEqual([])
})

test('trocar de aba antes de 800 ms e recarregar sem ter enviado não perdem o texto', async ({ page, context, api, guard }) => {
  guard.allow(/net::ERR_(INTERNET_DISCONNECTED|FAILED)/)
  const ficha = await api.ready()
  await add(api, ficha.id, 'Sessão')
  await openNotes(page, ficha.id)
  await text(page).fill('Escrito às pressas.')
  await tab(page, 'Resumo').tap()
  await tab(page, 'Anotações').tap()
  await expect(text(page)).toHaveValue('Escrito às pressas.')
  await expect.poll(() => bodyOf(api, ficha.id)).toBe('Escrito às pressas.')

  await context.setOffline(true)
  await text(page).fill('Escrito sem conexão.')
  await tab(page, 'Resumo').tap()
  await tab(page, 'Anotações').tap()
  await expect(text(page)).toHaveValue('Escrito sem conexão.')
  await expect(page.getByText('Sem conexão: o texto está guardado neste aparelho.')).toBeVisible()
  // A conexão volta só para o resto do aplicativo: a anotação continua sem sair até a página recarregar.
  await context.route('**/notes/*', route => route.abort())
  await context.setOffline(false)
  expect(await bodyOf(api, ficha.id)).toBe('Escrito às pressas.')
  await page.reload()
  await context.unroute('**/notes/*')
  await expect(saved(page)).toBeVisible()
  await tab(page, 'Anotações').tap()
  await expect(text(page)).toHaveValue('Escrito sem conexão.')
  await expect.poll(() => bodyOf(api, ficha.id), { timeout: 20_000 }).toBe('Escrito sem conexão.')
  await expect(page.getByText('Texto salvo')).toBeVisible()
})

test('a mesma nota em dois aparelhos: o segundo recebe aviso e não sobrescreve', async ({ page, browser, account, api, guard }) => {
  guard.allow(/status of 409[^[]*\[[^\]]*\/api\/characters\//)
  const ficha = await api.ready()
  await add(api, ficha.id, 'Porto', 'Começo.')
  await openNotes(page, ficha.id)
  const context = await browser.newContext({ storageState: account.state })
  const other = await context.newPage()
  guard.attach(other)
  await openNotes(other, ficha.id)
  await expect(text(other)).toHaveValue('Começo.')

  await text(page).fill('Do primeiro aparelho.')
  await expect.poll(() => bodyOf(api, ficha.id)).toBe('Do primeiro aparelho.')
  await text(other).fill('Do segundo aparelho.')
  await expect(conflict(other)).toBeVisible()
  await expect(other.getByRole('button', { name: 'Copiar meu texto' })).toBeVisible()
  await expect(text(other)).toHaveValue('Do segundo aparelho.')
  expect(await bodyOf(api, ficha.id)).toBe('Do primeiro aparelho.')
  await other.getByRole('button', { name: 'Usar a versão salva' }).tap()
  await expect(text(other)).toHaveValue('Do primeiro aparelho.')
  await expect(conflict(other)).toHaveCount(0)
  await context.close()
})

test('o link de leitura não mostra a aba Anotações', async ({ browser, api, guard }) => {
  const ficha = await api.ready()
  await add(api, ficha.id, 'xiquexique', 'xiquexique')
  const { token } = await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})
  const guest = await guestContext(browser)
  const reader = await guest.newPage()
  guard.attach(reader)
  const asked: string[] = []
  reader.on('request', request => { asked.push(request.url()) })
  await reader.goto('/#ler=' + token)
  await expect(tab(reader, 'Perfil')).toBeVisible()
  await expect(tab(reader, 'Anotações')).toHaveCount(0)
  await expect(reader.getByText('xiquexique')).toHaveCount(0)
  expect(asked.filter(url => url.includes('/notes'))).toEqual([])
  await guest.close()
})

test('as sete abas e uma nota longa cabem em 320 px', async ({ page, api }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const ficha = await api.ready()
  await add(api, ficha.id, 'Palavra'.repeat(17), 'Palavra'.repeat(200))
  await openNotes(page, ficha.id)
  await expect(cards(page)).toHaveCount(1)
  const wide = () => page.evaluate(() => [...document.querySelectorAll('.se *')]
    .filter(element => element.getBoundingClientRect().right > 321).map(element => element.tagName + '.' + element.className))
  expect(await wide()).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= 320 && window.innerWidth === 320)).toBe(true)
})

test('as anotações continuam utilizáveis enquanto uma ação da ficha é gravada', async ({ page, api, guard }) => {
  guard.allow(/net::ERR_FAILED/)
  const ficha = await api.ready()
  await add(api, ficha.id, 'Sessão')
  await openFicha(page, ficha.id)
  await page.route('**/api/characters/*/actions', route => route.request().method() === 'POST' ? route.abort() : route.fallback())
  await tab(page, 'Combate').tap()
  await page.getByRole('button', { name: 'Nova rodada' }).first().tap()
  await expect(page.getByRole('status').filter({ hasText: 'Aguardando reconexão' })).toBeVisible()
  await tab(page, 'Anotações').tap()
  await expect(text(page)).toBeEnabled()
  await text(page).fill('Anotado com a ação na fila.')
  await expect.poll(() => bodyOf(api, ficha.id)).toBe('Anotado com a ação na fila.')
})

// Daqui para baixo, as anotações do mestre: a conta do arquivo cria a campanha, outra leva as fichas.
type MasterNote = Note & { aboutId: string | null }

test.describe('anotações do mestre', () => {
  const area = (page: Page) => page.getByRole('region', { name: 'Anotações' })
  const notes = (page: Page) => area(page).getByRole('article')
  const about = (page: Page) => area(page).getByRole('combobox', { name: 'Personagem', exact: true })
  const filter = (page: Page) => area(page).getByRole('combobox', { name: 'Filtrar por personagem' })

  async function mesa(api: Api, playwright: PlaywrightWorkerArgs['playwright'], baseURL: string) {
    const { id } = await api.call<{ id: string }>('POST', '/campaigns', { name: 'Anotada ' + randomUUID().slice(0, 6) })
    const { code } = await api.call<{ code: string }>('GET', '/campaigns/' + id)
    const account = await createAccount(playwright, baseURL, 'jogadora')
    const player = new Api(await playwright.request.newContext({ baseURL, storageState: account.state }))
    await player.call('POST', '/campaigns/join', { code })
    const bring = async (name: string) => {
      const ficha = await player.ready(recruit(name))
      await player.call('POST', `/campaigns/${id}/characters`, { characterId: ficha.id })
      return ficha
    }
    const list = () => api.call<MasterNote[]>('GET', `/campaigns/${id}/notes`)
    return { id, player, list, vento: await bring('Vento'), brasa: await bring('Brasa') }
  }

  test('o mestre liga notas a personagens, filtra e busca, sem o aviso do jogador, também em 320 px', async ({ page, api, playwright, baseURL }) => {
    const { id, list, vento, brasa } = await mesa(api, playwright, baseURL!)
    await page.goto('/#campanha=' + id)
    await expect(create(page)).toBeVisible()
    await expect(page.getByText('Só você vê estas anotações')).toHaveCount(0)

    for (const [title, body, who] of [['Porto', 'A informação está no armazém.', 'Vento'], ['Contato', 'Encontro às sete.', 'Brasa']]) {
      const count = await notes(page).count()
      await create(page).tap()
      await expect(notes(page)).toHaveCount(count + 1)
      await titles(page).first().fill(title)
      await text(page).first().fill(body)
      await about(page).first().selectOption({ label: who })
    }
    await expect.poll(async () => (await list()).map(n => [n.title, n.aboutId]))
      .toEqual([['Contato', brasa.id], ['Porto', vento.id]])

    await filter(page).selectOption({ label: 'Vento' })
    await expect(notes(page)).toHaveCount(1)
    await expect(titles(page)).toHaveValue('Porto')
    await page.getByLabel('Buscar').fill('INFORMACAO')
    await expect(notes(page)).toHaveCount(1)
    await page.getByLabel('Buscar').fill('encontro')
    await expect(notes(page)).toHaveCount(0)
    await expect(page.getByText('Nenhuma anotação encontrada.')).toBeVisible()
    await filter(page).selectOption({ label: 'Todos' })
    await expect(notes(page)).toHaveCount(1)
    await expect(titles(page)).toHaveValue('Contato')
    // Uma nota nova não fica escondida pelo filtro.
    await filter(page).selectOption({ label: 'Vento' })
    await create(page).tap()
    await expect(notes(page)).toHaveCount(3)

    await page.setViewportSize({ width: 320, height: 640 })
    await titles(page).first().fill('Palavra'.repeat(17))
    await text(page).first().fill('Palavra'.repeat(200))
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= 320 && window.innerWidth === 320)).toBe(true)
    await expect.poll(async () => (await list()).length).toBe(3)
    await expect(area(page).getByText('Texto salvo')).toHaveCount(3)
  })

  test('uma nota aberta continua salvando depois que o personagem ligado sai', async ({ page, api, playwright, baseURL, guard }) => {
    guard.allow(/status of 400[^[]*\[[^\]]*\/api\/campaigns\/[^/]+\/notes\//)
    const { id, player, list, vento } = await mesa(api, playwright, baseURL!)
    await api.call('POST', `/campaigns/${id}/notes`, { id: randomUUID(), title: 'Porto', body: 'Começo.', aboutId: vento.id })
    await page.goto('/#campanha=' + id)
    await expect(about(page)).toHaveValue(vento.id)

    await player.call('DELETE', `/campaigns/${id}/characters/${vento.id}`)
    await text(page).fill('Depois da saída.')
    await expect.poll(async () => (await list()).map(n => [n.body, n.aboutId])).toEqual([['Depois da saída.', null]])
    await expect(area(page).getByText('Texto salvo')).toBeVisible()
    await expect(about(page)).toHaveValue('')
  })
})
