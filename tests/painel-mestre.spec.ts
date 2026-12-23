import { randomUUID } from 'node:crypto'
import type { Browser, Page, PlaywrightWorkerArgs } from '@playwright/test'
import { Api, createAccount, expect, test } from './support/fixtures'
import { recruit } from './support/sheets'

// O mestre é a conta do arquivo; cada teste cria a campanha e as jogadoras de que precisa.
const FORA = 'Esta ficha não está mais na campanha.'
// JPEG de 1 × 1.
const pixel = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k='

type Jogadora = { api: Api }

async function campaign(api: Api) {
  const { id } = await api.call<{ id: string }>('POST', '/campaigns', { name: 'Painel ' + randomUUID().slice(0, 6) })
  return api.call<{ id: string; name: string; code: string }>('GET', '/campaigns/' + id)
}

async function join(playwright: PlaywrightWorkerArgs['playwright'], baseURL: string, code: string): Promise<Jogadora> {
  const account = await createAccount(playwright, baseURL, 'painel')
  const api = new Api(await playwright.request.newContext({ baseURL, storageState: account.state }))
  await api.call('POST', '/campaigns/join', { code })
  return { api }
}

/** Ficha pronta, com imagem, já levada para a campanha. */
async function bring({ api }: Jogadora, campaignId: string, name: string) {
  const ficha = await api.ready(recruit(name))
  await api.call('POST', `/characters/${ficha.id}/portrait`, { image: pixel, thumb: pixel, crop: { x: 0, y: 0, zoom: 1 } })
  await api.call('POST', `/campaigns/${campaignId}/characters`, { characterId: ficha.id })
  return ficha
}

const card = (page: Page, name: string) =>
  page.getByRole('article').filter({ has: page.getByText(name, { exact: true }) })

/** Pedidos à API feitos pela página, separados das imagens. */
function watch(page: Page) {
  const data: string[] = [], images: string[] = []
  page.on('request', request => {
    const { pathname } = new URL(request.url())
    if (!pathname.startsWith('/api/')) return
    ;(pathname.includes('/portrait/') ? images : data).push(pathname)
  })
  return { data, images }
}

const visibility = (page: Page, state: 'hidden' | 'visible') => page.evaluate(value => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => value })
  document.dispatchEvent(new Event('visibilitychange', { bubbles: true }))
}, state)

async function semRolagem(page: Page) {
  for (const width of [320, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), { message: 'largura ' + width })
      .toBeLessThanOrEqual(0)
  }
  await page.setViewportSize({ width: 390, height: 844 })
}

test('o cartão mostra a situação, muda a cada 30 s e não consulta com a aba oculta', async ({ page, playwright, baseURL, api }) => {
  const mesa = await campaign(api)
  const jogadora = await join(playwright, baseURL!, mesa.code)
  const vento = await bring(jogadora, mesa.id, 'Vento')
  await bring(jogadora, mesa.id, 'Brasa')
  await bring(jogadora, mesa.id, 'Maré')
  const draft = await jogadora.api.draft()
  await jogadora.api.call('POST', `/campaigns/${mesa.id}/characters`, { characterId: draft.id })
  const condition = (name: string, duration: string, remaining: number) =>
    ({ id: randomUUID(), name, description: '', origin: 'Cena', target: 'defense', value: 0, duration, remaining })
  const changed = await jogadora.api.act(vento, {
    conditions: [condition('Atordoado', 'round', 2), condition('Passada', 'scene', 0)],
  }, 'Condições')

  await page.clock.install()
  const asked = watch(page)
  await page.goto('/#campanha=' + mesa.id)
  const ventoCard = card(page, 'Vento')
  await expect(ventoCard).toContainText('Jogadora de teste')
  for (const value of ['PV 17/17', 'PE 8/8', 'Sobrecarga 0/3', 'Defesa 13', 'Atordoado']) {
    await expect(ventoCard).toContainText(value)
  }
  await expect(ventoCard).not.toContainText('Passada')
  await expect(card(page, 'Novo personagem')).toContainText('Em criação')
  await expect(card(page, 'Novo personagem')).not.toContainText('PV')
  await expect.poll(() => ventoCard.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await expect.poll(() => asked.images.length).toBe(3)
  await semRolagem(page)

  // Quatro cartões, uma requisição de dados por atualização, sem pedir as miniaturas de novo.
  await jogadora.api.act(changed, { pv: 13 }, 'PV 17 → 13')
  let before = asked.data.length
  await page.clock.runFor(31_000)
  await expect(ventoCard).toContainText('PV 13/17')
  expect(asked.data.slice(before)).toEqual(['/api/campaigns/' + mesa.id])
  expect(asked.images).toHaveLength(3)

  await visibility(page, 'hidden')
  before = asked.data.length
  await page.clock.runFor(95_000)
  expect(asked.data.slice(before)).toEqual([])
  await visibility(page, 'visible')
  await expect.poll(() => asked.data.length).toBe(before + 1)

  // O rascunho também abre em leitura.
  await card(page, 'Novo personagem').getByRole('button').tap()
  await expect(page.getByText('Somente leitura')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Seções da ficha' })).toBeVisible()
})

test('a ficha aberta pelo mestre tem Perfil e nenhum controle do jogador', async ({ page, playwright, baseURL, api }) => {
  const mesa = await campaign(api)
  const jogadora = await join(playwright, baseURL!, mesa.code)
  const vento = await bring(jogadora, mesa.id, 'Vento')
  await jogadora.api.call('PATCH', `/characters/${vento.id}/profile`, {
    revision: 0, description: 'Capa cinza.', history: 'Veio do porto.',
  })

  await page.clock.install()
  const asked = watch(page)
  await page.goto('/#campanha=' + mesa.id)
  await card(page, 'Vento').getByRole('button').tap()
  await expect(page).toHaveURL(new RegExp(`#mestre=${mesa.id}/${vento.id}$`))
  await expect(page.getByRole('heading', { level: 1, name: 'Vento' })).toBeVisible()
  await expect(page.getByText('Somente leitura')).toBeVisible()

  // Com a ficha aberta, só ela é consultada.
  const before = asked.data.length
  await page.clock.runFor(31_000)
  await expect.poll(() => asked.data.slice(before)).toEqual([`/api/campaigns/${mesa.id}/characters/${vento.id}`])

  const forbidden = /^(Editar|Registrar|Gastar|Recuperar|Reduzir|Acumular|Nova |Desfazer|Atacar|Conjurar|Rolar|Condição|Usar habilidade|Compartilhar|Histórico|Anotações|Menu da ficha)/
  const nav = page.getByRole('navigation', { name: 'Seções da ficha' })
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const name of ['Resumo', 'Testes', 'Combate', 'Essência', 'Mochila', 'Perfil']) {
      await nav.getByRole('button', { name }).click()
      await expect(page.getByRole('button', { name: forbidden }), name + ' ' + width).toHaveCount(0)
    }
    await expect(nav.getByRole('button')).toHaveCount(6)
    await expect(page.getByText('Capa cinza.')).toBeVisible()
    await expect(page.getByText('Veio do porto.')).toBeVisible()
    await expect.poll(() => page.getByAltText('Imagem do personagem').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await expect(page.getByRole('region', { name: 'Últimas ações' })).toHaveCount(0)
  }
  await semRolagem(page)
  // As anotações do mestre são do painel; nada da ficha do jogador é pedido.
  const own = `/api/campaigns/${mesa.id}/notes`
  expect(asked.data.filter(path => /\/(notes|actions|profile)$/.test(path) && path !== own)).toEqual([])

  await page.getByRole('button', { name: 'Campanha' }).click()
  await expect(page).toHaveURL(new RegExp(`#campanha=${mesa.id}$`))
  await expect(card(page, 'Vento')).toBeVisible()
})

test('a ficha retirada some da tela do mestre na atualização seguinte', async ({ page, playwright, baseURL, api, guard }) => {
  guard.allow(/status of 404[^[]*\[[^\]]*\/api\/campaigns\/[^/]+\/characters\//)
  const mesa = await campaign(api)
  const jogadora = await join(playwright, baseURL!, mesa.code)
  const vento = await bring(jogadora, mesa.id, 'Vento')

  await page.clock.install()
  const asked = watch(page)
  await page.goto('/#campanha=' + mesa.id)
  await card(page, 'Vento').getByRole('button').tap()
  await expect(page.getByRole('heading', { level: 1, name: 'Vento' })).toBeVisible()

  await jogadora.api.call('DELETE', `/campaigns/${mesa.id}/characters/${vento.id}`)
  await page.clock.runFor(31_000)
  await expect(page.getByText(FORA)).toBeVisible()
  await expect(page.getByText('Vento')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Seções da ficha' })).toHaveCount(0)
  await expect(page.locator('.se-totals')).toHaveCount(0)

  // Depois do 404 não há mais consultas, nem ao voltar para a aba.
  const ended = asked.data.length
  await page.clock.runFor(95_000)
  await visibility(page, 'hidden')
  await visibility(page, 'visible')
  await page.clock.runFor(31_000)
  expect(asked.data.slice(ended)).toEqual([])

  // De volta à campanha, o cartão guardado não reaparece.
  await page.getByRole('button', { name: 'Campanha' }).click()
  await expect(page.getByText('Nenhum personagem ainda.')).toBeVisible()
  await expect(page.getByText('Vento')).toHaveCount(0)
})
