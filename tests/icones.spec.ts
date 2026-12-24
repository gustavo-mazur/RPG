import type { Page } from '@playwright/test'
import { expect, guestContext, openFicha, saved, test, totals } from './support/fixtures'
import { recruit } from './support/sheets'

const tab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name, exact: true })
const resource = (page: Page, name: 'Vida' | 'Esforço') =>
  page.getByRole('button', { name: new RegExp('Pontos de ' + name) }).locator('svg')

// Traços do coração partido nas duas grades, e a parte preenchida de um desenho.
const broken = 'path[d="M16 8L12 16H19L15 24"]'
const brokenSmall = 'path[d="M10 5L8 10H12L10 17"]'
const fill = 'path[fill="currentColor"]'

test('PV e PE se enchem conforme o nível e o coração parte com 0 PV', async ({ page, api }) => {
  let ficha = await api.ready()
  await openFicha(page, ficha.id)
  const drawn = async () => ({
    pv: await resource(page, 'Vida').locator(fill).getAttribute('d'),
    pe: await resource(page, 'Esforço').locator(fill).getAttribute('d'),
  })
  await expect(resource(page, 'Vida')).toHaveAttribute('viewBox', '0 0 32 32')
  await expect(totals(page, 'PV').locator('svg')).toHaveAttribute('viewBox', '0 0 20 20')
  const full = await drawn()

  ficha = await api.act(ficha, { pv: 8, pe: 2 }, 'Metade')
  await openFicha(page, ficha.id)
  await page.reload()
  await expect(totals(page, 'PV')).toContainText('8/17')
  const half = await drawn()
  expect(half.pv).not.toBe(full.pv)
  expect(half.pe).not.toBe(full.pe)
  await expect(resource(page, 'Vida').locator(broken)).toHaveCount(0)

  ficha = await api.act(ficha, { pv: 0, pe: 0 }, 'Queda')
  await page.reload()
  await expect(page.getByText('Condição crítica · 0 PV')).toBeVisible()
  await expect(resource(page, 'Vida').locator(broken)).toHaveCount(1)
  await expect(resource(page, 'Vida').locator(fill)).toHaveCount(0)
  await expect(totals(page, 'PV').locator(brokenSmall)).toHaveCount(1)
  // PE vazio fica só no contorno: o que sobra do preenchimento é um ponto, sem área.
  await expect(resource(page, 'Esforço').locator(fill)).toHaveAttribute('d', /^M([\d.]+ [\d.]+)(L\1)+Z$/)
})

test('a carta do naipe é cheia quando conhecida e em contorno quando não é', async ({ page, api }) => {
  const ficha = await api.ready()
  await openFicha(page, ficha.id)
  await tab(page, 'Essência').click()
  await expect(page.getByRole('img', { name: 'Espadas, naipe conhecido' })).toBeVisible()
  const unknown = page.getByRole('img', { name: 'Copas, naipe desconhecido' })
  await expect(unknown).toBeVisible()
  const outline = await unknown.innerHTML()

  await page.getByLabel('Naipe conhecido: Controle').check()
  const known = page.getByRole('img', { name: 'Copas, naipe conhecido' })
  await expect(known).toBeVisible()
  expect((await known.innerHTML()).replace(/<title>.*<\/title>/, '')).not.toBe(outline.replace(/<title>.*<\/title>/, ''))
  await expect(saved(page)).toBeVisible()
  await expect(page.getByRole('img', { name: 'Controle', exact: true })).toBeVisible()
})

test('o marcador da perícia acompanha o grau', async ({ page, api }) => {
  const ficha = await api.ready()
  await openFicha(page, ficha.id)
  await tab(page, 'Testes').click()
  const marker = (name: string) => page.locator('summary.pericia').filter({ hasText: name }).locator('svg').innerHTML()
  const drawn = [await marker('Atletismo'), await marker('Reflexos'), await marker('Medicina')]
  expect(new Set(drawn).size).toBe(3)
})

test('nenhum arquivo gráfico falta, da entrada à ficha, nos dois arranjos', async ({ page, api, browser, baseURL }) => {
  test.setTimeout(120_000)
  const requested: string[] = []
  const failed: string[] = []
  const watch = (target: Page) => {
    target.on('request', request => requested.push(new URL(request.url()).pathname))
    target.on('response', response => {
      const path = new URL(response.url()).pathname
      if (response.status() >= 400 && !path.startsWith('/api/')) failed.push(response.status() + ' ' + path)
    })
  }

  const visitor = await guestContext(browser)
  const entrance = await visitor.newPage()
  watch(entrance)
  await entrance.goto(baseURL + '/')
  await expect(entrance.getByRole('heading', { name: 'Entrar' })).toBeVisible()
  await entrance.goto(baseURL + '/offline.html')
  await entrance.waitForLoadState('networkidle')
  await visitor.close()

  const ficha = await api.ready()
  watch(page)
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(size)
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    await openFicha(page, ficha.id)
    for (const name of ['Testes', 'Combate', 'Essência', 'Mochila', 'Perfil', 'Anotações', 'Resumo']) {
      // Na lateral do computador o número do atalho faz parte do botão, mas não do nome.
      await tab(page, name).click()
      await page.waitForLoadState('networkidle')
    }
  }

  // Arquivos que o navegador só pede em certas ocasiões: ícones da aba, do aparelho e do manifesto.
  const manifest = await (await page.request.get('/manifest.webmanifest')).json()
  const icons = ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/design/icones/textura-trilho-metal.svg',
    ...manifest.icons.map((icon: { src: string }) => icon.src)]
  for (const path of icons) expect((await page.request.get(path)).status(), path).toBe(200)
  expect(failed).toEqual([])
  expect(requested.filter(path => /^\/design\/(assets|rotulos)\//.test(path))).toEqual([])
})
