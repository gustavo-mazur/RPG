import type { Page } from '@playwright/test'
import { enderecoAntigo, enderecoNovo, type Lugar } from '../apps/web/app/_rotas/enderecos'
import { TROCADAS } from '../apps/web/app/_rotas/telas'
import { createAccount, expect, guestContext, test, type Api } from './support/fixtures'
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
type Cenario = { ficha: string; rascunho: string; campanha: string; codigo: string; outraCampanha: string; fichaDoJogador: string; segredo: string }

/** **Para conferir mais uma tela ou situação, acrescente uma linha.** */
const telas: { nome: string; lugar: (c: Cenario) => Lugar; visitante?: true }[] = [
  { nome: 'personagens', lugar: () => ({ tela: 'personagens' }) },
  { nome: 'campanhas', lugar: () => ({ tela: 'campanhas' }) },
  { nome: 'campanha, mestre', lugar: c => ({ tela: 'campanha', id: c.campanha }) },
  { nome: 'campanha, jogador', lugar: c => ({ tela: 'campanha', id: c.outraCampanha }) },
  { nome: 'ficha lida pelo mestre', lugar: c => ({ tela: 'mestre', campanha: c.campanha, ficha: c.fichaDoJogador }) },
  { nome: 'convite', lugar: c => ({ tela: 'convite', codigo: c.codigo }) },
  ...(['jogar', 'personagem', 'essencia', 'mochila', 'perfil', 'anotacoes'] as const).map(aba => (
    { nome: 'ficha, ' + aba, lugar: (c: Cenario): Lugar => ({ tela: 'ficha', id: c.ficha, aba }) })),
  ...[1, 2, 3, 4, 5, 6, 7].map(etapa => (
    { nome: 'criação, etapa ' + etapa, lugar: (c: Cenario): Lugar => ({ tela: 'ficha', id: c.rascunho, etapa }) })),
  { nome: 'leitura pelo link', lugar: c => ({ tela: 'ler', segredo: c.segredo }), visitante: true },
  { nome: 'entrar', lugar: () => ({ tela: 'entrar' }), visitante: true },
  { nome: 'nova senha', lugar: () => ({ tela: 'nova-senha', segredo: 'a'.repeat(43) }), visitante: true },
]

let cenario: Promise<Cenario> | undefined
async function montar(api: Api, playwright: Parameters<typeof createAccount>[0], baseURL: string): Promise<Cenario> {
  type Campanha = { id: string }
  const outra = await createAccount(playwright, baseURL, 'outra')
  const ctx = await playwright.request.newContext({ baseURL, storageState: outra.state })
  const jogador = new (api.constructor as new (c: typeof ctx) => Api)(ctx)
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
  const { token } = await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})
  await ctx.dispose()
  return {
    ficha: ficha.id, rascunho: rascunho.id, campanha: campanha.id, codigo, outraCampanha: outraCampanha.id,
    fichaDoJogador: fichaDoJogador.id, segredo: token,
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

for (const { nome, lugar, visitante } of telas) {
  test('tela nova: ' + nome, async ({ page, api, browser, playwright, baseURL, guard }, testInfo) => {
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
