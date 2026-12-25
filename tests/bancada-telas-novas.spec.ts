import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { alerts, expect, test, type Api, type Ficha } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit, type SheetJson } from './support/sheets'

/**
 * A bancada da aba Essência: criar, editar e excluir manifestação, no computador (1919 × 909) e no celular (390 × 844).
 * Com `E2E_CAPTURAS=<pasta>`, guarda uma imagem de cada situação medida.
 */
test.beforeEach(async ({ page }, info) => {
  test.setTimeout(120_000)
  await page.setViewportSize(info.project.name === 'celular' ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  await page.goto('/personagens', { timeout: 60_000 })
  await expect.poll(async () => new URL(page.url()).pathname === '/' || await titulo(page, 'Personagens').count() > 0, { timeout: 30_000 }).toBe(true)
  test.skip(new URL(page.url()).pathname === '/', 'telas novas ainda não trocadas neste endereço')
})

const LONGO = 'Maximiliana Vasconcelos de Albuquerque e Sá Figueiredo Montenegro'
const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
const popup = (page: Page, nome: string) => page.getByRole('dialog', { name: nome })
const botao = (page: Page, nome: string) => page.getByRole('button', { name: nome, exact: true })
const aviso = (page: Page, texto: string | RegExp) => alerts(page).filter({ hasText: texto })
const mesa = (page: Page) => page.locator('.essencia-bancada')
const nome = (page: Page) => mesa(page).getByLabel('Nome da manifestação')
const recibo = (page: Page) => mesa(page).getByRole('region', { name: 'Custo' })
const custo = (page: Page) => recibo(page).getByRole('status')
const dente = (page: Page, grupo: string, qual: string) => mesa(page).getByRole('group', { name: grupo, exact: true }).locator('label').filter({ hasText: qual })
const gravadas = async (api: Api, ficha: Ficha) => (await api.get(ficha.id)).sheet.manifestations as SheetJson[]

async function abrir(page: Page, id: string) {
  await page.goto(`/ficha/${id}?aba=essencia`, { timeout: 60_000 })
  await expect(titulo(page, 'Essência')).toBeVisible({ timeout: 40_000 })
}
async function editar(page: Page) {
  await page.getByRole('group', { name: /^Escolhida:/ }).getByRole('button', { name: 'Editar', exact: true }).click()
  await expect(mesa(page)).toBeVisible()
}
async function encaixar(page: Page, encaixe: string | RegExp, peca: string) {
  await mesa(page).getByRole('button', { name: encaixe }).first().click()
  await mesa(page).getByRole('dialog').getByRole('button', { name: peca }).click()
  await expect(mesa(page).getByRole('dialog')).toHaveCount(0)
}

/** Nada passa da janela; no computador nada rola, e nada escrito passa da caixa dele. */
async function medir(page: Page, projeto: string, caso: string) {
  await page.waitForLoadState('networkidle')
  await page.mouse.move(0, 0)
  // O recibo termina de imprimir antes da foto.
  await page.waitForTimeout(1300)
  const celular = projeto === 'celular'
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `${caso}-${projeto}.png`), fullPage: celular })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, caso + ': rolagem lateral').toBeNull()
  if (!celular) expect.soft(baixo, caso + ': rolagem vertical').toBeNull()
  const defeitos = await page.evaluate(celular => {
    const nomeDe = (e: Element) => (e.getAttribute('class') ?? e.tagName) + ' “' + (e.textContent ?? '').trim().slice(0, 40) + '”'
    const achados: string[] = []
    const area = document.querySelector('.conta-area')!.getBoundingClientRect()
    for (const e of document.querySelectorAll('.conta-topo > *, .essencia-bancada, .essencia-bancada *')) {
      const c = e.getBoundingClientRect()
      if (c.width < 2 || c.height < 2 || e.closest('.dv-oculto, .dv-bancada-velho')) continue
      if (c.left < -1 || c.right > innerWidth + 1) achados.push('fora da janela: ' + nomeDe(e))
      if (!celular && e.closest('.essencia-bancada') && c.bottom > area.bottom + 2) achados.push(`passa ${Math.round(c.bottom - area.bottom)} px da área: ` + nomeDe(e))
    }
    // O papel do custo não cobre os botões dele.
    const tira = document.querySelector('.dv-bancada-tira')!.getBoundingClientRect(), acoes = document.querySelector('.dv-bancada-acoes')?.getBoundingClientRect()
    if (acoes && tira.bottom > acoes.top + 2) achados.push(`o recibo passa ${Math.round(tira.bottom - acoes.top)} px dos botões`)
    for (const e of document.querySelectorAll('.dv-bancada-tira .dv-botao, .dv-bancada-tira dd')) {
      const c = e.getBoundingClientRect()
      if (c.right > tira.right + 1 || c.left < tira.left - 1) achados.push('fora do papel: ' + nomeDe(e))
    }
    return achados.slice(0, 8)
  }, celular)
  expect.soft(defeitos, caso).toEqual([])
}

test('criar: nada entra na ficha até salvar; custo "?" salva, mas não usa', async ({ page, api }, info) => {
  const ficha = await api.ready(recruit('Nivaldo'))
  await abrir(page, ficha.id)
  await botao(page, 'Nova manifestação').click()
  await expect(mesa(page)).toBeFocused()
  await expect(page.locator('.essencia')).toHaveCount(0)
  await expect(custo(page)).toHaveText('Custo pendente')
  await expect(recibo(page)).toContainText('Informe o subtotal dos efeitos em PE.')
  await expect(botao(page, 'Usar em Jogar')).toBeDisabled()
  await expect(botao(page, 'Excluir')).toHaveCount(0)
  await medir(page, info.project.name, 'nova')
  // Sem mudança, fecha sem perguntar.
  await botao(page, 'Cancelar').click()
  await expect(page.getByRole('group', { name: 'Manifestações da ficha' })).toBeFocused()
  expect(await gravadas(api, ficha)).toHaveLength(1)

  await botao(page, 'Nova manifestação').click()
  await nome(page).fill('Eco')
  await botao(page, 'Salvar').click()
  await expect.poll(() => gravadas(api, ficha)).toHaveLength(2)
  expect((await gravadas(api, ficha))[1]).toMatchObject({ name: 'Eco', form: 'emanacao', effects: ['dano'], time: 'padrao', range: 'curto', resolution: 'direct', subtotal: null })
  await page.getByRole('list', { name: 'Manifestações' }).or(page.locator('.essencia-lista > .dv-manifestacoes')).first().getByRole('button', { name: /^Eco/ }).click()
  await expect(botao(page, 'Conjurar')).toBeDisabled()
  await expect(alerts(page)).toHaveCount(0)
})

test('editar: todos os campos, o custo e a DT pelas regras', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await api.act(await api.ready(recruit(LONGO)), { essence: { ...recruit().essence, forms: ['emanacao', 'conjuracao', 'fortificacao-revestimento'], effects: ['dano', 'protecao', 'condicao', 'percepcao', 'movimentacao'] } }, 'Preparo')
  await abrir(page, ficha.id)
  await editar(page)
  await expect(custo(page)).toHaveText('Custo 3 PE')
  await expect(botao(page, 'Salvar')).toBeDisabled()
  await nome(page).fill('Muralha de indiferença absoluta e irrevogável')
  await mesa(page).getByLabel('Descrição').fill('Ergue uma parede que ninguém tem vontade de atravessar. '.repeat(15))
  await encaixar(page, 'Trocar Emanação, forma', 'Fortificação')
  const sinal = () => mesa(page).locator('.dv-bancada-sinal').innerHTML()
  const antes = await sinal()
  await encaixar(page, 'Trocar Dano, efeito principal', 'Proteção')
  expect(await sinal()).not.toBe(antes)
  await encaixar(page, 'Adicionar efeito adicional', 'Proteção')
  await mesa(page).getByRole('button', { name: 'Adicionar efeito adicional' }).click()
  await medir(page, projeto, 'escolha')
  await mesa(page).getByRole('dialog').getByRole('button', { name: 'Condição' }).click()
  await dente(page, 'Tempo', 'Livre').click()
  await dente(page, 'Alcance', 'Médio').click()
  await mesa(page).getByText('Passiva', { exact: true }).click()
  await mesa(page).getByLabel('Dano', { exact: true }).fill('3d6 + Conjuração')
  await expect(custo(page)).toHaveText('Custo 6 PE, DT 16')
  await medir(page, projeto, 'cheia')

  // Duas rodadas pede uma técnica ativa e complexa.
  await dente(page, 'Tempo', 'Duas').click()
  await expect(custo(page)).toHaveText('Custo pendente')
  await expect(recibo(page)).toContainText('Conjuração prolongada exige uma técnica ativa e complexa.')
  await medir(page, projeto, 'com-erro')
  await mesa(page).getByText('Trajetória', { exact: true }).click()
  await mesa(page).getByText('Técnica complexa').click()
  await botao(page, 'Diminuir o custo dos efeitos').click()
  await expect(custo(page)).toHaveText('Custo 1 PE')
  await botao(page, 'Salvar').click()
  await expect(mesa(page)).toHaveCount(0)
  await expect.poll(async () => (await gravadas(api, ficha))[0]).toMatchObject({
    id: 'vendaval', name: 'Muralha de indiferença absoluta e irrevogável', form: 'fortificacao-revestimento', effects: ['protecao', 'protecao', 'condicao'],
    time: 'duas-rodadas', range: 'medio', resolution: 'trajectory', complex: true, subtotal: 2, damage: '3d6 + Conjuração', reason: 'Definido pelo mestre',
  })
})

test('cancelar pergunta, trocar de aba guarda, sair da ficha avisa', async ({ page, api }) => {
  const ficha = await api.ready(recruit('Nivaldo'))
  await abrir(page, ficha.id)
  await editar(page)
  await nome(page).fill('Outro nome')
  await botao(page, 'Cancelar').click()
  await popup(page, 'Sair sem salvar?').getByRole('button', { name: 'Continuar aqui' }).click()
  await expect(nome(page)).toHaveValue('Outro nome')

  await page.getByRole('navigation', { name: 'Abas da ficha' }).getByRole('button', { name: 'Perfil' }).click()
  await expect(aviso(page, 'Há uma edição sem salvar em Essência.')).toBeVisible()
  await botao(page, 'Ver').click()
  await expect(nome(page)).toHaveValue('Outro nome')
  await page.getByRole('link', { name: 'Personagens' }).click()
  await expect(popup(page, 'Sair sem salvar?')).toContainText('A edição aberta em Essência será perdida.')
  await popup(page, 'Sair sem salvar?').getByRole('button', { name: 'Continuar aqui' }).click()
  await botao(page, 'Cancelar').click()
  await popup(page, 'Sair sem salvar?').getByRole('button', { name: 'Sair sem salvar' }).click()
  await expect(mesa(page)).toHaveCount(0)
  expect((await api.get(ficha.id)).revision).toBe(ficha.revision)
})

test('usar em Jogar salva e já chega escolhida; excluir confirma', async ({ page, api }, info) => {
  const base = recruit('Nivaldo')
  const ficha = await api.ready({ ...base, manifestations: [...base.manifestations, { ...base.manifestations[0], id: 'eco', name: 'Eco' }] })
  await abrir(page, ficha.id)
  await page.locator('.essencia-lista > .dv-manifestacoes').getByRole('button', { name: /^Eco/ }).click()
  await editar(page)
  await nome(page).fill('Eco surdo')
  await botao(page, 'Usar em Jogar').click()
  await expect(titulo(page, 'Jogar')).toBeVisible()
  await expect(page.getByRole('main').getByText('Eco surdo').first()).toBeVisible()
  await expect.poll(async () => (await gravadas(api, ficha))[1].name).toBe('Eco surdo')

  await abrir(page, ficha.id)
  await editar(page)
  await botao(page, 'Excluir').click()
  await medir(page, info.project.name, 'excluir')
  await recibo(page).getByRole('button', { name: 'Cancelar' }).click()
  await botao(page, 'Excluir').click()
  await botao(page, 'Confirmar exclusão').click()
  await expect(mesa(page)).toHaveCount(0)
  await expect.poll(async () => (await gravadas(api, ficha)).map(t => t.id)).toEqual(['eco'])
})

test('recusada pelo servidor: a bancada reabre com tudo e salva de novo', async ({ page, api, guard }, info) => {
  guard.allow(/status of 400/)
  const ficha = await api.ready(recruit(LONGO))
  await abrir(page, ficha.id)
  const pedido = `**/api/characters/${ficha.id}`
  await page.route(pedido, rota => rota.request().method() === 'PATCH' ? rota.fulfill({ status: 400, json: { message: 'Dados inválidos.' } }) : rota.continue())
  await botao(page, 'Nova manifestação').click()
  await nome(page).fill('Eco')
  await botao(page, 'Salvar').click()
  await expect(aviso(page, 'Não salvou. Dados inválidos.')).toBeVisible()
  await expect(nome(page)).toHaveValue('Eco')
  await medir(page, info.project.name, 'recusada')
  await page.unroute(pedido)
  await nome(page).fill('Eco surdo')
  await botao(page, 'Salvar').click()
  await expect.poll(async () => (await gravadas(api, ficha)).map(t => t.name)).toEqual(['Vendaval', 'Eco surdo'])
  await expect(alerts(page)).toHaveCount(0)
})

test('sem rede e com conflito, o que foi escrito não se perde', async ({ page, api, guard }) => {
  guard.allow(/ERR_FAILED|status of 409/)
  const ficha = await api.ready(recruit('Nivaldo'))
  await abrir(page, ficha.id)
  const pedido = `**/api/characters/${ficha.id}`
  await page.route(pedido, rota => rota.request().method() === 'PATCH' ? rota.abort() : rota.continue())
  await editar(page)
  await nome(page).fill('Eco')
  await botao(page, 'Salvar').click()
  await expect(aviso(page, /Sem conexão/)).toBeVisible()
  await expect(page.getByRole('group', { name: 'Escolhida: Eco' })).toBeVisible()

  // Outra já aberta na bancada quando o conflito chega: ela espera a escolha.
  await botao(page, 'Nova manifestação').click()
  await nome(page).fill('Véu')
  await api.act(ficha, { money: 7 }, 'Outro aparelho')
  await page.unroute(pedido)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(botao(page, 'Manter a minha versão')).toBeVisible()
  await expect(botao(page, 'Salvar')).toHaveCount(0)
  await botao(page, 'Manter a minha versão').click()
  await popup(page, 'Manter a minha versão?').getByRole('button', { name: 'Manter a minha' }).click()
  await expect(nome(page)).toHaveValue('Véu')
  await botao(page, 'Salvar').click()
  await expect.poll(async () => (await gravadas(api, ficha)).map(t => t.name)).toEqual(['Eco', 'Véu'])
})
