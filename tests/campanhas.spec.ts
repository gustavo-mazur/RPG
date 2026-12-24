import { randomUUID } from 'node:crypto'
import type { Browser, Page, PlaywrightWorkerArgs } from '@playwright/test'
import { alerts, Api, createAccount, expect, guestContext, password, test, uniqueEmail } from './support/fixtures'
import { recruit } from './support/sheets'

// O mestre é a conta do arquivo; cada teste cria as jogadoras de que precisa.
const AVISO = 'O mestre poderá ler as fichas que você levar, incluindo o Perfil. Suas anotações continuam só suas.'
const INVALIDO = 'Convite inválido ou trocado pelo mestre.'
// JPEG de 1 × 1.
const pixel = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k='

type Campaign = { id: string; name: string; code: string; members: { id: string; name: string }[]; characters: { id: string }[] }

async function campaign(api: Api, name = 'Porto ' + randomUUID().slice(0, 6)) {
  const { id } = await api.call<{ id: string }>('POST', '/campaigns', { name })
  return api.call<Campaign>('GET', '/campaigns/' + id)
}

/** Outra conta, em um navegador próprio. */
async function player(
  browser: Browser, playwright: PlaywrightWorkerArgs['playwright'], baseURL: string, guard: { attach(page: Page): void },
) {
  const account = await createAccount(playwright, baseURL, 'jogadora')
  const context = await browser.newContext({ storageState: account.state })
  const page = await context.newPage()
  guard.attach(page)
  const api = new Api(await playwright.request.newContext({ baseURL, storageState: account.state }))
  return { account, context, page, api }
}

const card = (page: Page, name: string) =>
  page.getByRole('article').filter({ has: page.getByText(name, { exact: true }) })

/** Aceita ou recusa a próxima confirmação e devolve o texto perguntado. */
function answer(page: Page, accept: boolean) {
  return new Promise<string>(done => page.once('dialog', dialog => {
    done(dialog.message())
    void (accept ? dialog.accept() : dialog.dismiss())
  }))
}

const semRolagem = async (page: Page) => {
  for (const width of [320, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), { message: 'largura ' + width })
      .toBeLessThanOrEqual(0)
  }
}

test('a tela inicial leva às campanhas, e criar mostra o link e o código para copiar', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  const areas = page.getByRole('navigation', { name: 'Áreas' })
  await expect(areas.getByRole('link', { name: 'Personagens' })).toHaveAttribute('aria-current', 'page')
  await areas.getByRole('link', { name: 'Campanhas' }).tap()
  await expect(page.getByRole('heading', { level: 1, name: 'Campanhas' })).toBeVisible()
  await expect(page).toHaveURL(/#campanhas$/)

  const name = 'Cidade Baixa ' + randomUUID().slice(0, 6)
  await page.getByLabel('Nome da campanha').fill(name)
  await page.getByRole('button', { name: 'Criar campanha' }).tap()
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
  await expect(page).toHaveURL(/#campanha=[0-9a-f-]{36}$/)

  const code = await page.getByLabel('Código do convite').inputValue()
  expect(code).toMatch(/^[2-9A-Z]{8}$/)
  const link = await page.getByLabel('Link do convite').inputValue()
  expect(link).toBe(new URL(page.url()).origin + '/#convite=' + code)
  await page.getByRole('button', { name: 'Copiar link' }).tap()
  await expect(page.getByText('Link copiado.')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link)
  await page.getByRole('button', { name: 'Copiar código' }).tap()
  await expect(page.getByText('Código copiado.')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code)
  await semRolagem(page)

  await areas.getByRole('link', { name: 'Campanhas' }).click()
  await expect(card(page, name)).toContainText('Mestre')
  // No computador, o nome usa a largura do cartão, sem cair na coluna da roda de aspectos.
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect.poll(async () => (await card(page, name).locator('strong').boundingBox())!.width).toBeGreaterThan(150)
  await semRolagem(page)
})

test('o visitante abre o convite, cadastra-se e volta ao convite antes de entrar', async ({ browser, api, guard }) => {
  const mesa = await campaign(api)
  const context = await guestContext(browser)
  const page = await context.newPage()
  guard.attach(page)
  await page.goto('/#convite=' + mesa.code)
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
  await page.getByRole('button', { name: 'Criar conta' }).tap()
  await page.getByLabel('Nome do jogador').fill('Visitante')
  await page.getByLabel('E-mail').fill(uniqueEmail('visitante'))
  await page.getByLabel('Senha').fill(password)
  await page.getByRole('button', { name: 'Criar conta' }).tap()

  const convite = page.getByRole('heading', { name: mesa.name })
  await expect(convite).toBeVisible()
  await expect(page.getByText('Mestre: Jogadora campanhas')).toBeVisible()
  await expect(page.getByText(AVISO)).toBeVisible()
  await expect(page).toHaveURL(new RegExp('#convite=' + mesa.code + '$'))
  // O convite continua guardado mesmo com o endereço limpo, até entrar ou recusar.
  await page.goto('/')
  await expect(convite).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('rpg:convite'))).toBe(mesa.code)
  await semRolagem(page)

  await page.getByRole('button', { name: 'Entrar na campanha' }).click()
  await expect(page.getByText('Mestre: Jogadora campanhas')).toBeVisible()
  await expect(page).toHaveURL(new RegExp('#campanha=' + mesa.id + '$'))
  expect(await page.evaluate(() => sessionStorage.getItem('rpg:convite'))).toBeNull()
  await context.close()
})

test('quem já tem conta entra pelo login e pode recusar', async ({ browser, playwright, baseURL, api, guard }) => {
  const mesa = await campaign(api)
  const account = await createAccount(playwright, baseURL!, 'recusa')
  const context = await guestContext(browser)
  const page = await context.newPage()
  guard.attach(page)
  await page.goto('/#convite=' + mesa.code)
  await page.getByLabel('E-mail').fill(account.email)
  await page.getByLabel('Senha').fill(account.password)
  await page.getByRole('button', { name: 'Entrar' }).tap()
  await expect(page.getByText(AVISO)).toBeVisible()
  await page.getByRole('button', { name: 'Recusar' }).tap()
  await expect(page.getByRole('heading', { level: 1, name: 'Campanhas' })).toBeVisible()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Personagens' })).toBeVisible()
  expect((await api.call<Campaign>('GET', '/campaigns/' + mesa.id)).members).toEqual([])
  await context.close()
})

test('entrar com código aceita hífen e minúsculas, e um código inválido é explicado', async ({ browser, playwright, baseURL, api, guard }) => {
  guard.allow(/status of 404[^[]*\[[^\]]*\/api\/campaigns\/invites\//)
  const mesa = await campaign(api)
  const { page, context } = await player(browser, playwright, baseURL!, guard)
  await page.goto('/#campanhas')
  await page.getByLabel('Código do convite').fill('ABCD-EFGH')
  await page.getByRole('button', { name: 'Entrar com código' }).tap()
  await expect(alerts(page)).toHaveText(INVALIDO)
  await page.getByRole('button', { name: 'Voltar' }).tap()

  await page.getByLabel('Código do convite').fill((mesa.code.slice(0, 4) + '-' + mesa.code.slice(4)).toLowerCase())
  await page.getByRole('button', { name: 'Entrar com código' }).tap()
  await expect(page.getByRole('heading', { name: mesa.name })).toBeVisible()
  await expect(page.getByText(AVISO)).toBeVisible()
  await page.getByRole('button', { name: 'Entrar na campanha' }).tap()
  await expect(page.getByRole('heading', { level: 1, name: mesa.name })).toBeVisible()

  await page.getByRole('navigation', { name: 'Áreas' }).getByRole('link', { name: 'Campanhas' }).tap()
  await expect(card(page, mesa.name)).toContainText('Jogador')
  await context.close()
})

test('o mestre que abre o próprio convite recebe uma mensagem clara', async ({ page, api, guard }) => {
  guard.allow(/status of 409[^[]*\[[^\]]*\/api\/campaigns\/join\]/)
  const mesa = await campaign(api)
  await page.goto('/#convite=' + mesa.code)
  await page.getByRole('button', { name: 'Entrar na campanha' }).tap()
  await expect(alerts(page)).toHaveText('Você é o mestre desta campanha.')
  await page.getByRole('button', { name: 'Recusar' }).tap()
  await expect(page.getByRole('heading', { level: 1, name: 'Campanhas' })).toBeVisible()
})

test('levar uma ficha pronta e um rascunho, retirar, ver os colegas e sair', async ({ browser, playwright, baseURL, api, guard }) => {
  guard.allow(/status of 409[^[]*\[[^\]]*\/api\/campaigns\/[^/]+\/characters\]/)
  const mesa = await campaign(api)
  const other = await campaign(api)
  const colega = await player(browser, playwright, baseURL!, guard)
  await colega.api.call('POST', '/campaigns/join', { code: mesa.code })
  const theirs = await colega.api.ready(recruit('Brasa'))
  await colega.api.call('POST', `/characters/${theirs.id}/portrait`, { image: pixel, thumb: pixel, crop: { x: 0, y: 0, zoom: 1 } })
  await colega.api.call('POST', `/campaigns/${mesa.id}/characters`, { characterId: theirs.id })

  const { page, context, api: mine } = await player(browser, playwright, baseURL!, guard)
  await mine.call('POST', '/campaigns/join', { code: mesa.code })
  await mine.call('POST', '/campaigns/join', { code: other.code })
  const ready = await mine.ready(recruit('Vento'))
  await mine.draft()
  const away = await mine.ready(recruit('Longe'))
  await mine.call('POST', `/campaigns/${other.id}/characters`, { characterId: away.id })

  await page.goto('/#campanha=' + mesa.id)
  await expect(page.getByText('Mestre: Jogadora campanhas')).toBeVisible()
  const choice = page.getByLabel('Ficha')
  const bring = page.getByRole('button', { name: 'Levar ficha' })
  await expect(bring).toBeDisabled()
  await choice.selectOption({ label: 'Longe' })
  await bring.tap()
  await expect(alerts(page)).toHaveText('Esta ficha já está em outra campanha. Retire-a de lá primeiro.')

  await choice.selectOption(ready.id)
  await bring.tap()
  await expect(card(page, 'Vento')).toBeVisible()
  // Rascunho sem nome: identificado para o dono e nunca em branco.
  await choice.selectOption({ label: 'Novo personagem · Rascunho' })
  await bring.tap()
  await expect(card(page, 'Novo personagem')).toContainText('Rascunho')

  const colleague = card(page, 'Brasa')
  await expect(colleague.getByText('Jogadora de teste')).toBeVisible()
  await expect(colleague.locator('img')).toHaveAttribute('src', new RegExp(`/api/characters/${theirs.id}/portrait/thumb\\?v=`))
  await expect.poll(() => colleague.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await expect(colleague).toHaveText('BrasaJogadora de teste')
  await expect(colleague.getByRole('button')).toHaveCount(0)
  await expect(page.getByLabel('Código do convite')).toHaveCount(0)
  await semRolagem(page)

  await card(page, 'Novo personagem').getByRole('button', { name: 'Retirar' }).click()
  await expect(card(page, 'Novo personagem')).toHaveCount(0)
  await expect(card(page, 'Vento')).toBeVisible()

  const leave = page.getByRole('button', { name: 'Sair da campanha' })
  let asked = answer(page, false)
  await leave.click()
  expect(await asked).toContain('Sair da campanha')
  await expect(card(page, 'Vento')).toBeVisible()
  asked = answer(page, true)
  await leave.click()
  await asked
  await expect(page.getByRole('heading', { level: 1, name: 'Campanhas' })).toBeVisible()
  await expect(card(page, mesa.name)).toHaveCount(0)
  expect((await api.call<Campaign>('GET', '/campaigns/' + mesa.id)).characters.map(c => c.id)).toEqual([theirs.id])
  await context.close()
  await colega.context.close()
})

test('o mestre vê personagens e jogadores; remover, trocar o convite e excluir pedem confirmação', async ({ page, browser, playwright, baseURL, api, guard }) => {
  const mesa = await campaign(api)
  const jogadora = await player(browser, playwright, baseURL!, guard)
  await jogadora.api.call('POST', '/campaigns/join', { code: mesa.code })
  const draft = await jogadora.api.draft()
  await jogadora.api.call('POST', `/campaigns/${mesa.id}/characters`, { characterId: draft.id })

  await page.goto('/#campanha=' + mesa.id)
  await expect(card(page, 'Novo personagem')).toContainText(jogadora.account.name)
  await expect(page.getByRole('button', { name: 'Levar ficha' })).toHaveCount(0)
  await semRolagem(page)
  const code = page.getByLabel('Código do convite')

  const swap = page.getByRole('button', { name: 'Trocar convite' })
  let asked = answer(page, false)
  await swap.click()
  expect(await asked).toContain('Trocar o convite')
  await expect(code).toHaveValue(mesa.code)
  asked = answer(page, true)
  await swap.click()
  await asked
  await expect(code).not.toHaveValue(mesa.code)
  const second = await code.inputValue()

  const expel = page.getByRole('button', { name: 'Remover ' + jogadora.account.name })
  asked = answer(page, false)
  await expel.click()
  expect(await asked).toContain('Remover ' + jogadora.account.name)
  await expect(expel).toBeVisible()
  asked = answer(page, true)
  await expel.click()
  await asked
  await expect(expel).toHaveCount(0)
  await expect(card(page, 'Novo personagem')).toHaveCount(0)
  await expect(code).not.toHaveValue(second)

  const erase = page.getByRole('button', { name: 'Excluir campanha' })
  asked = answer(page, false)
  await erase.click()
  const warning = await asked
  expect(warning).toContain('anotações de mestre desta campanha serão apagadas')
  expect(warning).toContain('As fichas continuam com os jogadores')
  await expect(page.getByRole('heading', { level: 1, name: mesa.name })).toBeVisible()
  asked = answer(page, true)
  await erase.click()
  await asked
  await expect(page.getByRole('heading', { level: 1, name: 'Campanhas' })).toBeVisible()
  await expect(card(page, mesa.name)).toHaveCount(0)
  expect((await jogadora.api.get(draft.id)).id).toBe(draft.id)
  await jogadora.context.close()
})
