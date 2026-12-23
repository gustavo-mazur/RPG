import { randomFillSync } from 'node:crypto'
import type { Page } from '@playwright/test'
import sharp from 'sharp'
import { expect, guestContext, openFicha, saved, test, type Api } from './support/fixtures'
import { recruit } from './support/sheets'

const tab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name, exact: true })
const description = (page: Page) => page.getByLabel('Descrição')
const story = (page: Page) => page.getByLabel('História')
const picture = (page: Page) => page.getByRole('img', { name: 'Imagem do personagem' })
const textSaved = (page: Page) => page.getByText('Texto salvo')

type Profile = { description: string; history: string; revision: number; portrait: { version: string } | null }
const profileOf = (api: Api, id: string) => api.call<Profile>('GET', `/characters/${id}/profile`)

async function openProfile(page: Page, id: string) {
  await openFicha(page, id)
  await tab(page, 'Perfil').tap()
  await expect(story(page)).toBeVisible()
}

/** A imagem gravada no servidor, `full` ou `thumb`. */
async function stored(api: Api, id: string, size: 'full' | 'thumb') {
  const response = await api.ctx.get(`/api/characters/${id}/portrait/${size}`)
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe('image/jpeg')
  return response.body()
}
const pixel = async (image: Buffer, left: number, top: number) =>
  [...await sharp(image).extract({ left, top, width: 1, height: 1 }).raw().toBuffer()]

async function upload(page: Page, buffer: Buffer, name = 'retrato.png') {
  const sent = page.waitForResponse(r => r.url().endsWith('/portrait') && r.request().method() === 'POST')
  await page.getByLabel(/^(Escolher|Trocar) imagem$/).setInputFiles({ name, mimeType: 'image/png', buffer })
  expect((await sent).status()).toBe(201)
}

/** Metade esquerda vermelha e metade direita azul. */
async function halves() {
  const blue = await sharp({ create: { width: 800, height: 800, channels: 3, background: '#0000ff' } }).png().toBuffer()
  return sharp({ create: { width: 1600, height: 800, channels: 3, background: '#ff0000' } })
    .composite([{ input: blue, left: 800, top: 0 }]).png().toBuffer()
}

test('a aba Perfil reúne a identidade, que sai do Resumo', async ({ page, api }) => {
  const ficha = await api.ready({ ...recruit(), squad: 'Sétimo', motivation: 'Proteger a esquadra.' })
  await openFicha(page, ficha.id)
  await expect(page.getByText('Identidade e motivação')).toHaveCount(0)
  await expect(page.getByLabel('Motivação')).toHaveCount(0)
  await tab(page, 'Perfil').tap()
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Vento')
  await expect(page.getByLabel('Jogador')).toHaveValue('Jogadora de teste')
  await expect(page.getByLabel('Patente')).toHaveValue('Recruta')
  await expect(page.getByLabel('Esquadrão')).toHaveValue('Sétimo')
  await expect(page.getByLabel('Motivação')).toHaveValue('Proteger a esquadra.')
  await expect(page.getByText('Sem imagem')).toBeVisible()
})

test('a etapa 1 se chama Perfil e a criação conclui sem imagem, descrição e história', async ({ page, api }) => {
  const ficha = await api.draft(recruit())
  await openFicha(page, ficha.id)
  await expect(page.getByRole('heading', { level: 1, name: 'Perfil' })).toBeVisible()
  await expect(story(page)).toBeVisible()
  await expect(page.getByLabel('Escolher imagem')).toBeAttached()
  await page.getByRole('button', { name: 'Revisão', exact: true }).tap()
  await page.getByRole('button', { name: 'Concluir criação' }).tap()
  await expect(tab(page, 'Resumo')).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('region', { name: 'Pendências da ficha' })).toHaveCount(0)
})

test('descrição e história continuam lá após recarregar', async ({ page, api }) => {
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  await description(page).fill('Cabelo branco.\nCicatriz no queixo.')
  await story(page).fill('Cresceu no porto.')
  await expect(textSaved(page)).toBeVisible()
  await page.reload()
  await expect(saved(page)).toBeVisible()
  await tab(page, 'Perfil').tap()
  await expect(description(page)).toHaveValue('Cabelo branco.\nCicatriz no queixo.')
  await expect(story(page)).toHaveValue('Cresceu no porto.')
  expect(await profileOf(api, ficha.id)).toMatchObject({ history: 'Cresceu no porto.' })
  expect((await api.get(ficha.id)).revision).toBe(ficha.revision)
})

test('sair da aba antes de 800 ms e ficar sem conexão não perdem o texto', async ({ page, context, api, guard }) => {
  guard.allow(/net::ERR_(INTERNET_DISCONNECTED|FAILED)/)
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  await story(page).fill('Escrito às pressas.')
  await tab(page, 'Resumo').tap()
  await tab(page, 'Perfil').tap()
  await expect(story(page)).toHaveValue('Escrito às pressas.')
  await expect.poll(async () => (await profileOf(api, ficha.id)).history).toBe('Escrito às pressas.')

  await context.setOffline(true)
  await story(page).fill('Escrito sem conexão.')
  await tab(page, 'Resumo').tap()
  await tab(page, 'Perfil').tap()
  await expect(story(page)).toHaveValue('Escrito sem conexão.')
  await expect(page.getByText('Sem conexão: o texto está guardado neste aparelho.')).toBeVisible()
  await context.setOffline(false)
  await expect.poll(async () => (await profileOf(api, ficha.id)).history, { timeout: 20_000 }).toBe('Escrito sem conexão.')
  await expect(textSaved(page)).toBeVisible()
})

test('um texto mudado em outro aparelho avisa e não sobrescreve', async ({ page, api, guard }) => {
  guard.allow(/status of 409[^[]*\[[^\]]*\/api\/characters\//)
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  await api.call('PATCH', `/characters/${ficha.id}/profile`, { revision: 0, description: '', history: 'Do outro aparelho.' })
  await story(page).fill('Deste aparelho.')
  await expect(page.getByText('Este texto mudou em outro aparelho')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Copiar meu texto' })).toBeVisible()
  await expect(story(page)).toHaveValue('Deste aparelho.')
  expect((await profileOf(api, ficha.id)).history).toBe('Do outro aparelho.')
  await page.getByRole('button', { name: 'Usar a versão salva' }).tap()
  await expect(story(page)).toHaveValue('Do outro aparelho.')
  await expect(page.getByText('Este texto mudou em outro aparelho')).toHaveCount(0)
})

test('um PNG transparente grande vira JPEG de até 1280 px, com fundo branco', async ({ page, api }) => {
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  const red = await sharp({ create: { width: 1000, height: 1000, channels: 4, background: '#ff0000ff' } }).png().toBuffer()
  await upload(page, await sharp({ create: { width: 4000, height: 3000, channels: 4, background: '#00000000' } })
    .composite([{ input: red, left: 1500, top: 1000 }]).png().toBuffer())
  await expect(picture(page)).toBeVisible()
  const image = await stored(api, ficha.id, 'full')
  expect(await sharp(image).metadata()).toMatchObject({ format: 'jpeg', width: 1280, height: 960 })
  expect(image.length).toBeLessThanOrEqual(500_000)
  for (const channel of await pixel(image, 0, 0)) expect(channel).toBeGreaterThan(250)
  const thumb = await stored(api, ficha.id, 'thumb')
  expect(await sharp(thumb).metadata()).toMatchObject({ format: 'jpeg', width: 320, height: 320 })
  expect(thumb.length).toBeLessThanOrEqual(80_000)
})

test('uma foto difícil de comprimir ainda cabe nos limites', async ({ page, api }) => {
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  const noise = randomFillSync(Buffer.alloc(1600 * 1600 * 3))
  await upload(page, await sharp(noise, { raw: { width: 1600, height: 1600, channels: 3 } }).png().toBuffer())
  const image = await stored(api, ficha.id, 'full')
  expect(image.length).toBeLessThanOrEqual(500_000)
  expect((await sharp(image).metadata()).width).toBeLessThanOrEqual(1280)
  expect((await stored(api, ficha.id, 'thumb')).length).toBeLessThanOrEqual(80_000)
})

test('um arquivo que não é imagem mostra o aviso', async ({ page, api }) => {
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  await page.getByLabel('Escolher imagem').setInputFiles({ name: 'texto.png', mimeType: 'image/png', buffer: Buffer.from('só texto') })
  await expect(page.getByText('Não foi possível abrir esta imagem. Use JPG, PNG ou WebP.')).toBeVisible()
  expect((await profileOf(api, ficha.id)).portrait).toBeNull()
})

test('ajustar o enquadramento troca só a miniatura, e remover volta ao espaço vazio', async ({ page, api, guard }) => {
  guard.allow(/status of 404[^[]*\[[^\]]*\/api\//)
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  await upload(page, await halves())
  const full = await stored(api, ficha.id, 'full')
  const centered = await stored(api, ficha.id, 'thumb')

  await page.getByRole('button', { name: 'Ajustar enquadramento' }).tap()
  const frame = page.getByRole('group', { name: 'Enquadramento da miniatura' })
  const zoom = page.getByLabel('Zoom')
  await zoom.focus()
  await page.keyboard.press('ArrowRight')
  await expect(zoom).not.toHaveValue('1')
  // Arrastar a imagem para a direita mostra a metade esquerda, vermelha.
  await expect(frame.locator('img')).toHaveJSProperty('complete', true)
  await frame.scrollIntoViewIfNeeded()
  const box = (await frame.boundingBox())!
  await page.mouse.move(box.x + 10, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 3, box.y + box.height / 2, { steps: 5 })
  await page.mouse.up()
  const sent = page.waitForResponse(r => r.url().endsWith('/portrait') && r.request().method() === 'POST')
  await page.getByRole('button', { name: 'Salvar enquadramento' }).tap()
  expect((await sent).request().postDataJSON()).not.toHaveProperty('image')
  await expect(frame).toHaveCount(0)

  const moved = await stored(api, ficha.id, 'thumb')
  expect(moved.equals(centered)).toBe(false)
  const [red, , blue] = await pixel(moved, 300, 160)
  expect(red).toBeGreaterThan(200)
  expect(blue).toBeLessThan(60)
  expect((await stored(api, ficha.id, 'full')).equals(full)).toBe(true)

  // O cartão da lista mostra a miniatura.
  await page.getByRole('button', { name: 'Fichas' }).tap()
  const card = page.locator(`img.retrato[src*="${ficha.id}/portrait/thumb?v="]`)
  await expect(card).toBeVisible()
  await expect(card).toHaveJSProperty('naturalWidth', 320)

  await openProfile(page, ficha.id)
  page.once('dialog', dialog => { void dialog.accept() })
  await page.getByRole('button', { name: 'Remover imagem' }).tap()
  await expect(page.getByText('Sem imagem')).toBeVisible()
  await expect(picture(page)).toHaveCount(0)
  expect((await api.ctx.get(`/api/characters/${ficha.id}/portrait/full`)).status()).toBe(404)
})

test('com link ativo o Perfil avisa, e o link mostra história e imagem sem edição', async ({ page, browser, api, guard }) => {
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  const warning = page.getByText('Quem tem o link de leitura também vê este Perfil.')
  await expect(warning).toHaveCount(0)
  await upload(page, await halves())
  await story(page).fill('Cresceu no porto.')
  await expect(textSaved(page)).toBeVisible()

  await page.getByRole('button', { name: 'Menu da ficha' }).tap()
  await page.getByRole('button', { name: 'Gerar link de leitura' }).tap()
  const link = await page.getByLabel('Link de leitura').inputValue()
  await expect(warning).toBeVisible()

  const guest = await guestContext(browser)
  const reader = await guest.newPage()
  guard.attach(reader)
  const asked = reader.waitForRequest(r => r.url().includes('/api/shared/portrait/full'))
  await reader.goto(link)
  await tab(reader, 'Perfil').tap()
  expect((await asked).url()).toMatch(/\?v=[0-9a-f-]{36}$/)
  await expect(reader.getByText('Cresceu no porto.')).toBeVisible()
  await expect(picture(reader)).toHaveJSProperty('naturalWidth', 1280)
  await expect(reader.locator('textarea:enabled')).toHaveCount(0)
  await expect(reader.getByLabel('Descrição')).toHaveCount(0)
  await expect(reader.getByLabel('História')).toHaveCount(0)
  await expect(reader.locator('input[type=file], input[type=range]')).toHaveCount(0)
  await expect(reader.getByRole('button', { name: /imagem|enquadramento/i })).toHaveCount(0)
  await expect(reader.getByLabel('Nome', { exact: true })).toBeDisabled()
  await guest.close()
})

test('o Perfil com imagem cabe em 320 px', async ({ page, api }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const ficha = await api.ready()
  await openProfile(page, ficha.id)
  await upload(page, await halves())
  await story(page).fill('Palavra'.repeat(60))
  await page.getByRole('button', { name: 'Ajustar enquadramento' }).tap()
  await expect(page.getByRole('group', { name: 'Enquadramento da miniatura' })).toBeVisible()
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= 320 && window.innerWidth === 320)
  expect(await fits()).toBe(true)
  await page.getByRole('button', { name: 'Fichas' }).tap()
  await expect(page.locator('img.retrato').first()).toBeVisible()
  expect(await fits()).toBe(true)
})
