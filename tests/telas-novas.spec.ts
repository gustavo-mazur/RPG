import type { Page } from '@playwright/test'
import { enderecoAntigo, enderecoNovo, type Lugar } from '../apps/web/app/_rotas/enderecos'
import { TROCADAS } from '../apps/web/app/_rotas/telas'
import { alerts, createAccount, expect, guestContext, test, Api } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit } from './support/sheets'

/**
 * Cada tela nova em 1919 × 909, sem rolagem nenhuma, e em 390 × 844, sem rolagem lateral.
 *
 * As telas ainda não trocadas só aparecem em desenvolvimento. Para conferi-las, com `pnpm dev` aberto:
 *   E2E_BASE_URL=http://127.0.0.1:3000 pnpm exec playwright test telas-novas
 * No build de produção, o teste confere que elas levam ao site antigo. Com `E2E_TELAS_NOVAS=1`, isso falha:
 * serve para ter certeza de que todas foram medidas.
 */

/** O que existe no banco para as telas abrirem. */
type Cenario = { ficha: string; rascunho: string; campanha: string; codigo: string; outraCampanha: string; fichaDoJogador: string; segredo: string; convite: string }

/** **Para conferir mais uma tela ou situação, acrescente uma linha.** */
const telas: { nome: string; lugar: (c: Cenario) => Lugar; visitante?: true; /** Erros de console esperados. */ erros?: RegExp }[] = [
  { nome: 'personagens', lugar: () => ({ tela: 'personagens' }) },
  { nome: 'campanhas', lugar: () => ({ tela: 'campanhas' }) },
  { nome: 'campanha, mestre', lugar: c => ({ tela: 'campanha', id: c.campanha }) },
  { nome: 'campanha, jogador', lugar: c => ({ tela: 'campanha', id: c.outraCampanha }) },
  { nome: 'ficha lida pelo mestre', lugar: c => ({ tela: 'mestre', campanha: c.campanha, ficha: c.fichaDoJogador }) },
  { nome: 'convite, novo', lugar: c => ({ tela: 'convite', codigo: c.convite }) },
  { nome: 'convite, mestre', lugar: c => ({ tela: 'convite', codigo: c.codigo }) },
  { nome: 'convite, inválido', lugar: () => ({ tela: 'convite', codigo: '22222222' }), erros: /status of 404/ },
  ...(['jogar', 'personagem', 'essencia', 'mochila', 'perfil', 'anotacoes'] as const).map(aba => (
    { nome: 'ficha, ' + aba, lugar: (c: Cenario): Lugar => ({ tela: 'ficha', id: c.ficha, aba }) })),
  ...[1, 2, 3, 4, 5, 6, 7].map(etapa => (
    { nome: 'criação, etapa ' + etapa, lugar: (c: Cenario): Lugar => ({ tela: 'ficha', id: c.rascunho, etapa }) })),
  { nome: 'leitura pelo link', lugar: c => ({ tela: 'ler', segredo: c.segredo }), visitante: true },
  { nome: 'leitura, link revogado', lugar: () => ({ tela: 'ler', segredo: 'a'.repeat(43) }), visitante: true, erros: /status of 404/ },
  { nome: 'leitura, link incompleto', lugar: () => ({ tela: 'ler' }), visitante: true },
  { nome: 'entrar', lugar: () => ({ tela: 'entrar' }), visitante: true },
  { nome: 'nova senha', lugar: () => ({ tela: 'nova-senha', segredo: 'a'.repeat(43) }), visitante: true },
]

let cenario: Promise<Cenario> | undefined
async function montar(api: Api, playwright: Parameters<typeof createAccount>[0], baseURL: string): Promise<Cenario> {
  type Campanha = { id: string }
  const outra = await createAccount(playwright, baseURL, 'outra')
  const ctx = await playwright.request.newContext({ baseURL, storageState: outra.state })
  const jogador = new Api(ctx)
  const [ficha, rascunho, campanha, outraCampanha, fichaDoJogador] = await Promise.all([
    api.ready(), api.draft(recruit('Rascunho')), api.call<Campanha>('POST', '/campaigns', { name: 'Mesa de terça' }),
    jogador.call<Campanha>('POST', '/campaigns', { name: 'Mesa de sexta' }), jogador.ready(recruit('Colega')),
  ])
  const codigoDe = async (quem: Api, id: string) => (await quem.call<{ code: string }>('GET', '/campaigns/' + id)).code
  const codigo = await codigoDe(api, campanha.id)
  await jogador.call('POST', '/campaigns/join', { code: codigo })
  await jogador.call('POST', `/campaigns/${campanha.id}/characters`, { characterId: fichaDoJogador.id })
  await api.call('POST', '/campaigns/join', { code: await codigoDe(jogador, outraCampanha.id) })
  await api.call('POST', `/campaigns/${outraCampanha.id}/characters`, { characterId: ficha.id })
  const longa = await jogador.call<Campanha>('POST', '/campaigns', { name: 'O estranho caso do elevador que só para no andar que ninguém consegue encontrar' })
  const convite = await codigoDe(jogador, longa.id)
  const { token } = await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})
  await ctx.dispose()
  return {
    ficha: ficha.id, rascunho: rascunho.id, campanha: campanha.id, codigo, outraCampanha: outraCampanha.id,
    fichaDoJogador: fichaDoJogador.id, segredo: token, convite,
  }
}

async function medir(page: Page, celular: boolean) {
  await page.setViewportSize(celular ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, 'rolagem lateral').toBeNull()
  if (!celular) expect.soft(baixo, 'rolagem vertical').toBeNull()
}

// Controle: se a medida não enxergasse uma sobra, os testes abaixo passariam à toa.
test('a medida enxerga o que passa da janela, mesmo escondido', async ({ page }) => {
  await page.setContent('<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><div style="height:100vh"></div>')
  expect(await sobra(page)).toEqual({ lado: null, baixo: null })
  await page.setContent('<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0;overflow:hidden"><div class="largo" style="width:200vw;height:200vh"></div>')
  const { lado, baixo } = await sobra(page)
  expect(lado).toContain('div.largo')
  expect(baixo).toContain('div.largo')
})

for (const { nome, lugar, visitante, erros } of telas) {
  test('tela nova: ' + nome, async ({ page, api, browser, playwright, baseURL, guard }, testInfo) => {
    if (erros) guard.allow(erros)
    const alvo = lugar(await (cenario ??= montar(api, playwright, baseURL!)))
    let aberta = page
    if (visitante) {
      aberta = await (await guestContext(browser)).newPage()
      guard.attach(aberta)
    }
    const celular = testInfo.project.name === 'celular'
    await aberta.setViewportSize(celular ? { width: 390, height: 844 } : { width: 1919, height: 909 })
    await aberta.goto(enderecoNovo(alvo))
    const nova = aberta.locator(`[data-tela="${alvo.tela}"]`)
    // O site antigo fica todo em `/`.
    const foiAoAntigo = () => new URL(aberta.url()).pathname === '/'
    await expect.poll(async () => foiAoAntigo() || await nova.count() > 0, { message: 'a tela abriu', timeout: 30_000 }).toBe(true)
    if (foiAoAntigo()) {
      expect(TROCADAS[alvo.tela], 'tela já trocada não volta ao site antigo').toBe(false)
      expect(process.env.E2E_TELAS_NOVAS, 'a tela nova precisava aparecer').toBeFalsy()
      const { pathname, hash } = new URL(aberta.url())
      expect(pathname + hash).toBe(enderecoAntigo(alvo))
      testInfo.annotations.push({ type: 'não medida', description: 'ainda não trocada: foi ao site antigo' })
      return
    }
    await expect(nova.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 15_000 })
    await aberta.waitForLoadState('networkidle')
    await medir(aberta, celular)
    if (visitante) await aberta.context().close()
  })
}

test.describe('convite e leitura, por situação', () => {
  const pedido = '**/api/campaigns/invites/**', lida = '**/api/shared/character'
  test.beforeEach(() => { test.setTimeout(120_000) })
  /** Abre a tela nova. Pula o teste quando este endereço ainda leva ao site antigo. */
  async function abrir(page: Page, alvo: Lugar, celular: boolean) {
    await page.setViewportSize(celular ? { width: 390, height: 844 } : { width: 1919, height: 909 })
    await page.goto(enderecoNovo(alvo), { timeout: 60_000 })
    const nova = page.locator(`[data-tela="${alvo.tela}"]`), foiAoAntigo = () => new URL(page.url()).pathname === '/'
    await expect.poll(async () => foiAoAntigo() || await nova.count() > 0, { timeout: 30_000 }).toBe(true)
    test.skip(foiAoAntigo(), 'tela ainda não trocada neste endereço')
  }
  /** Um mestre só deste teste, com uma campanha. */
  async function comMestre(playwright: Parameters<typeof createAccount>[0], baseURL: string, name: string) {
    const { state } = await createAccount(playwright, baseURL, 'mestre')
    const api = new Api(await playwright.request.newContext({ baseURL, storageState: state }))
    const { id } = await api.call<{ id: string }>('POST', '/campaigns', { name })
    return { api, id, ...await api.call<{ code: string }>('GET', '/campaigns/' + id) }
  }

  test('convite: sem rede, tentativas demais, falha ao entrar, entrada e quem já participa', async ({ page, playwright, baseURL, guard }, info) => {
    guard.allow(/ERR_FAILED|status of (429|503)/)
    const celular = info.project.name === 'celular'
    const mesa = await comMestre(playwright, baseURL!, 'O estranho caso do elevador que só para no andar que ninguém consegue encontrar')
    const alvo: Lugar = { tela: 'convite', codigo: mesa.code }
    await page.route(pedido, rota => rota.abort())
    await abrir(page, alvo, celular)
    await expect(page.getByText('Sem conexão', { exact: true })).toBeVisible()
    await medir(page, celular)
    await page.unroute(pedido)
    await page.route(pedido, rota => rota.fulfill({ status: 429, json: { message: 'Muitas tentativas. Aguarde alguns minutos.' } }))
    await page.getByRole('button', { name: 'Tentar novamente' }).click()
    await expect(alerts(page).filter({ hasText: 'Muitas tentativas' })).toHaveCount(1)
    await medir(page, celular)
    await page.unroute(pedido)
    await page.getByRole('button', { name: 'Tentar novamente' }).click()

    await expect(page.getByText('Você entra como jogador')).toBeVisible()
    await expect(page.getByRole('definition').first()).toContainText('O estranho caso do elevador')
    await expect(page.getByRole('definition').nth(1)).toHaveText('Jogadora mestre')
    const entrar = page.getByRole('button', { name: 'Entrar na campanha' })
    await page.route('**/campaigns/join', rota => rota.fulfill({ status: 503, json: { message: 'Servidor indisponível. Tente novamente.' } }))
    await entrar.click()
    await expect(alerts(page).filter({ hasText: 'Servidor indisponível' })).toBeVisible()
    await medir(page, celular)
    await page.getByRole('button', { name: 'Fechar' }).click()
    await page.unroute('**/campaigns/join')
    await entrar.click()
    await page.waitForURL('**/campanhas/' + mesa.id, { timeout: 40_000 })

    await abrir(page, alvo, celular)
    await expect(page.getByText('Você já é jogador')).toBeVisible()
    await expect(page.getByRole('heading', { name: /O estranho caso do elevador/ })).toBeVisible()
    await medir(page, celular)
    await page.getByRole('button', { name: 'Abrir campanha' }).click()
    await page.waitForURL('**/campanhas/' + mesa.id, { timeout: 40_000 })
  })

  test('convite trocado pelo mestre depois de aberto', async ({ page, playwright, baseURL, guard }, info) => {
    guard.allow(/status of 404/)
    const mesa = await comMestre(playwright, baseURL!, 'Poço de Sal')
    await abrir(page, { tela: 'convite', codigo: mesa.code }, info.project.name === 'celular')
    const entrar = page.getByRole('button', { name: 'Entrar na campanha' })
    await expect(entrar).toBeVisible()
    await mesa.api.call('POST', `/campaigns/${mesa.id}/code`)
    await entrar.click()
    await expect(page.getByText('Convite inválido', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Voltar' }).click()
    await page.waitForURL('**/campanhas', { timeout: 40_000 })
  })

  test('leitura: sem rede, ficha aberta e link revogado enquanto se lê', async ({ browser, api, guard }, info) => {
    guard.allow(/ERR_FAILED|status of 404/)
    const celular = info.project.name === 'celular'
    const ficha = await api.ready(recruit('Maximiliana Vasconcelos de Albuquerque e Sá Figueiredo Montenegro'))
    const { id, token } = await api.call<{ id: string; token: string }>('POST', `/characters/${ficha.id}/shares`, {})
    const contexto = await guestContext(browser), page = await contexto.newPage()
    guard.attach(page)
    await page.route(lida, rota => rota.abort())
    await abrir(page, { tela: 'ler', segredo: token }, celular)
    await expect(page.getByRole('heading', { name: 'Sem conexão' })).toBeVisible()
    await medir(page, celular)
    await page.unroute(lida)
    await page.getByRole('button', { name: 'Tentar novamente' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Jogar' })).toBeVisible()
    await expect(page.getByText(/Maximiliana/).filter({ visible: true }).first()).toBeVisible()
    await expect(page.getByText('Somente leitura')).toBeVisible()
    await medir(page, celular)
    await api.call('DELETE', `/characters/${ficha.id}/shares/${id}`)
    // Voltar para a aba consulta de novo, depois dos 5 s em que a resposta ainda vale.
    await page.waitForTimeout(5_200)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    await expect(alerts(page).filter({ hasText: 'Link inválido ou revogado' })).toBeVisible()
    await expect(page.getByText(/Maximiliana/)).toHaveCount(0)
    await contexto.close()
  })
})

/** A leitura de cada medidor precisa caber na caixa: a página não rola, mas o texto passaria da borda. */
test('medidores do crachá e do cartão do mestre não vazam', async ({ page, guard }, info) => {
  // Em produção a vitrine não existe, e o navegador registra o 404 antes de o teste ser pulado.
  guard.allow(/404.*\/dossie\/pecas\//)
  const celular = info.project.name === 'celular'
  await page.setViewportSize(celular ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  for (const peca of ['mestre', 'arquivo']) {
    const resposta = await page.goto('/dossie/pecas/' + peca, { timeout: 60_000 })
    test.skip(resposta?.status() === 404, 'a vitrine só existe em desenvolvimento')
    await page.evaluate(() => document.fonts.ready.then(() => true))
    const medidores = page.locator(':is(.dv-cartao, .dv-arquivo-cracha) .dv-medidor')
    await expect(medidores.first()).toBeVisible()
    expect(await medidores.evaluateAll(todos => todos.filter(m =>
      m.querySelector('.dv-medidor-maximo')!.getBoundingClientRect().right > m.getBoundingClientRect().right - 4)
      .map(m => m.textContent)), peca).toEqual([])
  }
})
