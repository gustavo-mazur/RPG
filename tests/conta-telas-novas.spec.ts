import type { Page, PlaywrightWorkerArgs } from '@playwright/test'
import { alerts, Api, createAccount, expect, test } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit } from './support/sheets'

/**
 * Personagens e Campanhas do site novo, no computador (1919 × 909) e no celular (390 × 844).
 * Só vale onde as telas novas aparecem: em desenvolvimento, ou depois de trocadas.
 */
test.beforeEach(async ({ page }, info) => {
  test.setTimeout(120_000)
  await page.setViewportSize(info.project.name === 'celular' ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  await page.goto('/personagens', { timeout: 60_000 })
  await expect.poll(async () => new URL(page.url()).pathname === '/' || await titulo(page, 'Personagens').count() > 0, { timeout: 30_000 }).toBe(true)
  test.skip(new URL(page.url()).pathname === '/', 'telas novas ainda não trocadas neste endereço')
})

const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome })
const caminho = (page: Page) => { const { pathname, search } = new URL(page.url()); return pathname + search }
/** Em desenvolvimento, a primeira visita a cada rota espera ela compilar. */
const chegar = (page: Page, onde: string | RegExp) => page.waitForURL(url => typeof onde === 'string' ? url.pathname + url.search === onde : onde.test(url.pathname + url.search), { timeout: 40_000 })
const cracha = (page: Page, nome: string) => page.getByRole('list', { name: 'Em jogo' }).getByRole('article', { name: nome, exact: true })
const pasta = (page: Page, nome: string) => page.getByRole('article', { name: 'Campanha ' + nome })

/** Conta nova no lugar da conta do arquivo, para a tela começar com o que o teste montar. */
async function outraConta(page: Page, playwright: PlaywrightWorkerArgs['playwright'], baseURL: string, rotulo: string) {
  const conta = await createAccount(playwright, baseURL, rotulo)
  await page.context().clearCookies()
  await page.context().addCookies(conta.state.cookies)
  return new Api(await playwright.request.newContext({ baseURL, storageState: conta.state }))
}
async function semSobra(page: Page, celular: boolean) {
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, 'rolagem lateral').toBeNull()
  if (!celular) expect.soft(baixo, 'rolagem vertical').toBeNull()
}
/** No computador, as ações aparecem com o ponteiro em cima; no toque, ficam sempre à vista. */
async function escolher(page: Page, nome: string, toque: boolean) {
  if (!toque) await cracha(page, nome).getByRole('button', { name: nome, exact: true }).hover()
}

test('Personagens cabe com 0, 1, 6 e 12 fichas', async ({ page, playwright, baseURL }, info) => {
  const celular = info.project.name === 'celular'
  const api = await outraConta(page, playwright, baseURL!, 'cabe')
  let feitas = 0
  for (const quantas of [0, 1, 6, 12]) {
    for (; feitas < quantas; feitas++) await api.ready(recruit(feitas === 5 ? 'Maria Antônia das Neves Cavalcanti de Albuquerque e Sá' : 'Recruta ' + feitas))
    if (quantas === 6) await api.draft(recruit('Rascunho'))
    await page.reload()
    await expect(page.getByRole('list', { name: 'Em jogo' }).getByRole('article')).toHaveCount(quantas)
    await expect(page.getByRole('button', { name: 'Criar personagem' })).toBeVisible()
    await semSobra(page, celular)
  }
  // Tudo se alcança rolando a gaveta por dentro.
  await cracha(page, 'Recruta 0').scrollIntoViewIfNeeded()
  await expect(cracha(page, 'Recruta 0')).toBeInViewport()
})

test('criar, continuar o rascunho na etapa em que parou e abrir a ficha', async ({ page, playwright, baseURL }, info) => {
  const toque = info.project.name === 'celular'
  const api = await outraConta(page, playwright, baseURL!, 'abre')
  const rascunho = await api.draft(recruit('Samira')), pronta = await api.ready(recruit('Nivaldo'))
  await api.call('PATCH', `/characters/${rascunho.id}/step`, { step: 4 })
  await page.reload()
  await expect(page.getByText('Etapa 4 de 7: Habilidades')).toBeVisible()
  await page.getByRole('button', { name: 'Continuar Samira' }).click()
  await chegar(page, `/ficha/${rascunho.id}/criacao?etapa=4`)
  await page.goto('/personagens')
  await escolher(page, 'Nivaldo', toque)
  await cracha(page, 'Nivaldo').getByRole('button', { name: 'Nivaldo', exact: true }).click()
  await chegar(page, '/ficha/' + pronta.id)
  await page.goto('/personagens')
  await page.getByRole('button', { name: 'Criar personagem' }).click()
  await chegar(page, /^\/ficha\/[\w-]+\/criacao\?etapa=1$/)
  expect(await api.call<unknown[]>('GET', '/characters')).toHaveLength(3)
})

test('o crachá e o rascunho abrem em qualquer ponto, com um toque só', async ({ page, playwright, baseURL }, info) => {
  const toque = info.project.name === 'celular'
  const api = await outraConta(page, playwright, baseURL!, 'toque')
  const pronta = await api.ready(recruit('Íris')), rascunho = await api.draft(recruit('Caio'))
  const cartoes = [
    { cartao: () => cracha(page, 'Íris').locator('.dv-arquivo-corpo'), destino: '/ficha/' + pronta.id },
    { cartao: () => page.getByRole('article', { name: 'Rascunho: Caio' }).locator('.dv-arquivo-papel'), destino: new RegExp(`^/ficha/${rascunho.id}/criacao`) },
  ]
  // Foto, meio, medidores e rodapé: longe do nome e do botão.
  for (const { cartao, destino } of cartoes) for (const [x, y] of [[.2, .25], [.5, .5], [.8, .4], [.5, .9]]) {
    await page.goto('/personagens')
    const { width, height } = (await cartao().boundingBox())!
    const position = { x: width * x, y: height * y }
    if (toque) await cartao().tap({ position }); else await cartao().click({ position })
    await chegar(page, destino)
  }
})

test('duplicar abre a cópia, e excluir pergunta antes', async ({ page, playwright, baseURL }, info) => {
  const toque = info.project.name === 'celular'
  const api = await outraConta(page, playwright, baseURL!, 'copia')
  const ficha = await api.ready(recruit('Olga'))
  await page.reload()
  await escolher(page, 'Olga', toque)
  await page.getByRole('button', { name: 'Duplicar Olga' }).click()
  await chegar(page, /^\/ficha\/[\w-]+$/)
  expect(caminho(page)).not.toBe('/ficha/' + ficha.id)
  await page.goto('/personagens')
  await escolher(page, 'Olga', toque)
  await page.getByRole('button', { name: 'Excluir Olga', exact: true }).click()
  const pergunta = page.getByRole('alertdialog', { name: /Excluir Olga e todo o seu histórico/ })
  await expect(pergunta.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(pergunta).toBeHidden()
  await expect(page.getByRole('button', { name: 'Excluir Olga', exact: true })).toBeFocused()
  // O ponteiro ficou sobre a vaga ao lado: volta ao crachá, como a pessoa faria.
  if (!toque) await escolher(page, 'Olga', toque)
  await page.getByRole('button', { name: 'Excluir Olga', exact: true }).click()
  await pergunta.getByRole('button', { name: 'Excluir' }).click()
  await expect(cracha(page, 'Olga')).toHaveCount(0)
  await expect(cracha(page, 'Cópia de Olga')).toBeVisible()
  expect((await api.call<{ id: string }[]>('GET', '/characters')).map(f => f.id)).not.toContain(ficha.id)
})

test('sem conexão mostra o cabo solto e volta sozinho; a ação que falha avisa e não perde a lista', async ({ page, playwright, baseURL, guard }, info) => {
  guard.allow(/ERR_FAILED|ERR_INTERNET_DISCONNECTED|status of 503/)
  const api = await outraConta(page, playwright, baseURL!, 'rede')
  await api.draft(recruit('Tomé'))
  const lista = '**/api/characters'
  await page.route(lista, rota => rota.abort())
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Sem conexão' })).toBeVisible()
  await semSobra(page, info.project.name === 'celular')
  await page.unroute(lista)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(page.getByRole('article', { name: 'Rascunho: Tomé' })).toBeVisible()

  await page.route(lista, rota => rota.fulfill({ status: 503, json: { message: 'Servidor indisponível. Tente novamente.' } }))
  await page.getByRole('button', { name: 'Criar personagem' }).click()
  await expect(alerts(page).filter({ hasText: 'Servidor indisponível' })).toBeVisible()
  await expect(page.getByRole('article', { name: 'Rascunho: Tomé' })).toBeVisible()
  await semSobra(page, info.project.name === 'celular')
  await page.getByRole('button', { name: 'Fechar' }).click()
  await expect(alerts(page)).toHaveCount(0)

  await page.reload()
  await expect(alerts(page)).toContainText('Não foi possível abrir as fichas')
  await semSobra(page, info.project.name === 'celular')
  await page.unroute(lista)
  await page.getByRole('button', { name: 'Tentar novamente' }).click()
  await expect(page.getByRole('article', { name: 'Rascunho: Tomé' })).toBeVisible()
})

test('Campanhas: criar, papel, nome do mestre, código e saída', async ({ page, playwright, baseURL, guard }, info) => {
  guard.allow(/status of (404|503)/)
  const celular = info.project.name === 'celular'
  const mestre = new Api(await playwright.request.newContext({ baseURL, storageState: (await createAccount(playwright, baseURL!, 'mestre')).state }))
  const mesa = async (name: string) => {
    const { id } = await mestre.call<{ id: string }>('POST', '/campaigns', { name })
    return { id, ...await mestre.call<{ code: string }>('GET', '/campaigns/' + id) }
  }
  const api = await outraConta(page, playwright, baseURL!, 'jogador')
  await page.goto('/campanhas')
  await expect(page.getByRole('heading', { name: 'Nenhuma campanha ainda' })).toBeVisible()
  await semSobra(page, celular)

  // Criar leva à campanha, onde está o convite.
  await page.getByRole('button', { name: 'Criar campanha' }).click()
  await expect(page.getByText('Informe o nome da campanha.')).toBeVisible()
  await page.getByLabel('Nome da campanha').fill('Turno da madrugada')
  await page.keyboard.press('Enter')
  await chegar(page, /^\/campanhas\/[\w-]+$/)

  // O código errado fica para corrigir; o certo leva ao convite; o de quem já entrou, à campanha.
  const sal = await mesa('Poço de Sal')
  await page.goto('/campanhas')
  await expect(pasta(page, 'Turno da madrugada')).toContainText('Mestre')
  const codigo = page.getByLabel(/Código do convite/)
  await codigo.fill('22222222')
  await expect(page.getByText('Convite inválido ou trocado pelo mestre.')).toBeVisible()
  await codigo.fill(sal.code.toLowerCase())
  await chegar(page, '/convite/' + sal.code)
  await api.call('POST', '/campaigns/join', { code: sal.code })
  await page.goto('/campanhas')
  await expect(pasta(page, 'Poço de Sal')).toContainText('Mestre Jogadora mestre')
  await semSobra(page, celular)
  await codigo.fill(sal.code)
  await chegar(page, '/campanhas/' + sal.id)

  // Sair pergunta antes. Se o servidor recusa, a pasta volta.
  await page.goto('/campanhas')
  const sair = async () => {
    await pasta(page, 'Poço de Sal').getByRole('button', { name: 'Sair da campanha' }).click()
    await page.getByRole('alertdialog', { name: 'Sair desta campanha?' }).getByRole('button', { name: 'Sair' }).click()
  }
  await page.route('**/leave', rota => rota.fulfill({ status: 503, json: { message: 'Servidor indisponível. Tente novamente.' } }))
  await sair()
  await expect(alerts(page).filter({ hasText: 'Servidor indisponível' })).toBeVisible()
  await expect(pasta(page, 'Poço de Sal')).toBeVisible()
  await page.unroute('**/leave')
  await sair()
  await expect(pasta(page, 'Poço de Sal')).toHaveCount(0)
  await expect.poll(async () => (await api.call<{ name: string }[]>('GET', '/campaigns')).map(c => c.name)).toEqual(['Turno da madrugada'])
})

test('pelo teclado: trocar de área, abrir a ficha e sair da conta', async ({ page, playwright, baseURL }) => {
  const api = await outraConta(page, playwright, baseURL!, 'teclado')
  const ficha = await api.ready(recruit('Ivo'))
  await page.reload()
  await expect(cracha(page, 'Ivo')).toBeVisible()
  const areas = page.getByRole('navigation', { name: 'Áreas' })
  await expect(areas.getByRole('link', { name: 'Personagens' })).toHaveAttribute('aria-current', 'page')
  await areas.getByRole('link', { name: 'Personagens' }).focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(titulo(page, 'Campanhas')).toBeVisible()
  await page.goBack()
  await areas.getByRole('link', { name: 'Campanhas' }).focus()
  for (const nome of ['Instalar', 'Sair', 'Ivo']) {
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: nome, exact: true })).toBeFocused()
  }
  // As ações do crachá aparecem com o foco nele.
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Duplicar Ivo' })).toBeFocused()
  await expect(page.getByRole('button', { name: 'Duplicar Ivo' })).toBeInViewport()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Enter')
  await chegar(page, '/ficha/' + ficha.id)
  await page.goto('/personagens')
  await page.getByRole('button', { name: 'Sair', exact: true }).click()
  // Sem conta, a pessoa vai a Entrar: no site novo ou, antes da troca, no antigo.
  await expect(page.getByLabel('E-mail')).toBeVisible()
})
