import type { Page, Request } from '@playwright/test'
import { enderecoAntigo, enderecoNovo, type Lugar } from '../apps/web/app/_rotas/enderecos'
import { TROCADAS } from '../apps/web/app/_rotas/telas'
import { createAccount, expect, guestContext, test, type Api } from './support/fixtures'
import { recruit } from './support/sheets'

// Como as rotas novas entram, guardam segredos e mantêm a ficha aberta. Só vale onde as telas novas aparecem:
// em desenvolvimento, ou depois de trocadas.
test.beforeEach(async ({ page }) => {
  await page.goto('/entrar')
  await expect.poll(async () => new URL(page.url()).pathname !== '/entrar' || await page.locator('[data-tela]').count() > 0
    || await page.getByRole('status').count() > 0).toBe(true)
  // Quem já entrou é levado a Personagens; só a tela não trocada leva a `/`.
  await page.waitForLoadState('networkidle')
  test.skip(new URL(page.url()).pathname === '/', 'telas novas ainda não trocadas neste endereço')
})

async function preencher(page: Page, conta: { email: string; password: string }) {
  await page.getByLabel('E-mail').fill(conta.email)
  await page.getByLabel('Senha').fill(conta.password)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
}
const caminho = (page: Page) => { const { pathname, search } = new URL(page.url()); return pathname + search }

test('visitante vai a Entrar e volta ao destino, com a aba', async ({ browser, api, account }) => {
  const ficha = await api.ready()
  const page = await (await guestContext(browser)).newPage()
  await page.goto(`/ficha/${ficha.id}?aba=mochila`)
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
  expect(caminho(page)).toBe('/entrar?volta=' + encodeURIComponent(`/ficha/${ficha.id}?aba=mochila`))
  // Senha errada fica na tela, sem ser tratada como sessão perdida.
  await preencher(page, { ...account, password: 'senha-errada' })
  await expect(page.getByText('E-mail ou senha incorretos.')).toBeVisible()
  await preencher(page, account)
  await expect(page.getByRole('heading', { name: 'Mochila' })).toBeVisible()
  expect(caminho(page)).toBe(`/ficha/${ficha.id}?aba=mochila`)
  await page.context().close()
})

test('entrar nunca leva para fora do site', async ({ page }) => {
  for (const volta of ['https://mau.example/', '//mau.example', '/\\mau.example', '/.//mau.example']) {
    await page.goto('/entrar?volta=' + encodeURIComponent(volta))
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    expect(caminho(page), volta).toBe('/personagens')
  }
})

test('trocar de aba não pede nada ao servidor nem fecha a ficha, e voltar retoma a aba anterior', async ({ page, api }) => {
  const ficha = await api.ready()
  await page.goto('/ficha/' + ficha.id)
  await expect(page.getByRole('heading', { name: 'Jogar' })).toBeVisible()
  await page.waitForLoadState('networkidle')
  const pedidos: string[] = []
  page.on('request', pedido => { if (pedido.resourceType() !== 'font') pedidos.push(pedido.url()) })
  const abas = page.getByRole('navigation', { name: 'Abas da ficha' })
  await abas.getByRole('button', { name: 'Mochila' }).click()
  await expect(page.getByRole('heading', { name: 'Mochila' })).toBeVisible()
  await abas.getByRole('button', { name: 'Essência' }).click()
  await expect(page.getByRole('heading', { name: 'Essência' })).toBeVisible()
  expect(caminho(page)).toBe(`/ficha/${ficha.id}?aba=essencia`)
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Mochila' })).toBeVisible()
  expect(pedidos).toEqual([])
})

test('rascunho abre na etapa em que parou, e ficha pronta não abre na criação', async ({ page, api }) => {
  const rascunho = await api.draft(recruit('Rascunho')), pronta = await api.ready()
  await api.call('PATCH', `/characters/${rascunho.id}/step`, { step: 4 })
  await page.goto('/ficha/' + rascunho.id)
  await expect(page.getByRole('heading', { level: 1, name: 'Habilidades' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Etapas da criação' }).getByRole('button', { name: /^5\. / }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Essência e cartas' })).toBeVisible()
  expect(caminho(page)).toBe(`/ficha/${rascunho.id}/criacao?etapa=5`)
  await page.goto(`/ficha/${pronta.id}/criacao`)
  await expect(page.getByRole('heading', { name: 'Jogar' })).toBeVisible()
  expect(caminho(page)).toBe('/ficha/' + pronta.id)
})

test('sessão perdida leva a Entrar, e a fila guardada é enviada ao voltar', async ({ page, playwright, baseURL, browser, guard }) => {
  guard.allow(/status of 401/)
  // Conta própria: a sessão dela é encerrada no meio do teste.
  const conta = await createAccount(playwright, baseURL!, 'perde')
  const aberta = await (await browser.newContext({ storageState: conta.state })).newPage()
  const ctx = await playwright.request.newContext({ baseURL, storageState: conta.state })
  const api = new (await import('./support/fixtures')).Api(ctx)
  const ficha = await api.ready()
  await aberta.goto('/ficha/' + ficha.id)
  await expect(aberta.getByRole('heading', { name: 'Jogar' })).toBeVisible()
  // Uma edição feita antes de a sessão terminar, no formato em que a fila fica no aparelho.
  const { id: usuario } = await api.call<{ id: string }>('GET', '/auth/me')
  await aberta.evaluate(async ({ chave, mudanca }) => {
    const banco = await new Promise<IDBDatabase>((ok, erro) => {
      const pedido = indexedDB.open('keyval-store')
      pedido.onupgradeneeded = () => pedido.result.createObjectStore('keyval')
      pedido.onsuccess = () => ok(pedido.result); pedido.onerror = () => erro(pedido.error)
    })
    await new Promise(ok => { const t = banco.transaction('keyval', 'readwrite'); t.objectStore('keyval').put([mudanca], chave); t.oncomplete = ok })
    banco.close()
  }, {
    chave: `rpg:${usuario}:${ficha.id}`,
    mudanca: { path: '', revision: ficha.revision, operationId: crypto.randomUUID(), sheet: { ...ficha.sheet, motivation: 'Escrita sem sessão' } },
  })
  // A sessão termina depois que a ficha abriu e antes de a fila ser enviada.
  await aberta.route(`**/api/characters/${ficha.id}`, async rota => {
    if (rota.request().method() === 'PATCH') await api.call('POST', '/auth/logout')
    await rota.continue()
  })
  await aberta.reload()
  await expect(aberta.getByRole('heading', { name: 'Entrar' })).toBeVisible()
  expect(caminho(aberta)).toBe('/entrar?volta=' + encodeURIComponent('/ficha/' + ficha.id))
  await aberta.unroute(`**/api/characters/${ficha.id}`)
  await preencher(aberta, conta)
  await expect(aberta.getByRole('heading', { name: 'Jogar' })).toBeVisible()
  await expect.poll(async () => (await aberta.request.get('/api/characters/' + ficha.id)).json()
    .then((salva: { sheet: { motivation: string } }) => salva.sheet.motivation)).toBe('Escrita sem sessão')
  await ctx.dispose()
  await aberta.context().close()
})

/** Tudo o que um pedido revela no endereço ou em cabeçalhos que costumam ir para registros. */
const exposto = (pedido: Request) => pedido.url() + ' ' + (pedido.headers().referer ?? '') + ' ' + (pedido.headers()['next-url'] ?? '')
  + ' ' + (pedido.headers()['next-router-state-tree'] ?? '')

test('o segredo da leitura e o da nova senha não saem no endereço de nenhum pedido', async ({ browser, api, guard }) => {
  guard.allow(/status of 400/)
  const visitante = await guestContext(browser)
  const page = await visitante.newPage()
  const pedidos: Request[] = []
  page.on('request', pedido => pedidos.push(pedido))
  const segredo = await lerSegredo(api)
  await page.goto(enderecoNovo({ tela: 'ler', segredo }))
  await expect(page.getByRole('heading', { name: 'Vento' })).toBeVisible()
  // Recarregar continua funcionando.
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Vento' })).toBeVisible()
  const reset = 'r'.repeat(43)
  await page.goto(enderecoNovo({ tela: 'nova-senha', segredo: reset }))
  await page.getByLabel('Nova senha').fill('uma-senha-nova')
  await page.getByRole('button', { name: 'Definir nova senha' }).click()
  await expect(page.getByText(/inválido ou expirou/)).toBeVisible()
  await page.getByRole('link', { name: 'Ir para Entrar' }).click()
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(pedidos.filter(pedido => exposto(pedido).includes(segredo) || exposto(pedido).includes(reset)).map(exposto)).toEqual([])
  expect(pedidos.filter(pedido => pedido.headers().authorization === 'Bearer ' + segredo).length).toBeGreaterThan(0)
  await visitante.close()
})
async function lerSegredo(api: Api) {
  const ficha = await api.ready()
  return (await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})).token
}

test('links antigos levam à tela nova só depois da troca dela', async ({ page, api }) => {
  const ficha = await api.ready()
  const campanha = await api.call<{ id: string }>('POST', '/campaigns', { name: 'Mesa' })
  const { code } = await api.call<{ code: string }>('GET', '/campaigns/' + campanha.id)
  const lugares: Lugar[] = [
    { tela: 'personagens' }, { tela: 'campanhas' }, { tela: 'campanha', id: campanha.id }, { tela: 'convite', codigo: code },
    { tela: 'ficha', id: ficha.id }, { tela: 'ler', segredo: await lerSegredo(api) }, { tela: 'nova-senha', segredo: 'a'.repeat(43) },
  ]
  for (const lugar of lugares) {
    await page.goto('about:blank')
    await page.goto(enderecoAntigo(lugar))
    await page.waitForLoadState('networkidle')
    const { pathname, search, hash } = new URL(page.url())
    expect(pathname + search + hash).toBe(TROCADAS[lugar.tela] ? enderecoNovo(lugar) : enderecoAntigo(lugar))
  }
})

test('o CSS do site antigo não alcança as telas novas, nem o contrário', async ({ page }) => {
  const variaveis = () => page.evaluate(() => {
    const raiz = getComputedStyle(document.documentElement), novo = document.querySelector('.dv')
    return { antigo: raiz.getPropertyValue('--papel'), novo: novo ? getComputedStyle(novo).getPropertyValue('--dv-tinta') : '' }
  })
  await page.goto('/personagens')
  await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
  expect(await variaveis()).toEqual({ antigo: '', novo: expect.stringMatching(/\S/) })
  if (TROCADAS.personagens) return // `/` já leva à tela nova
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
  expect(await variaveis()).toEqual({ antigo: expect.stringMatching(/\S/), novo: '' })
})
