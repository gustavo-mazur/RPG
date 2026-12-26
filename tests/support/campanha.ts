import { join } from 'node:path'
import type { Browser, Page, PlaywrightWorkerArgs } from '@playwright/test'
import { Api, createAccount, expect, type Account } from './fixtures'
import { recruit } from './sheets'

/** Campanha com o mestre e um jogador por nome, cada um com a conta e a ficha dele. */
export type Jogador = { api: Api; ficha: string; conta: Account }
type Pw = PlaywrightWorkerArgs['playwright']
export const tamanho = (projeto: string) => projeto === 'celular' ? { width: 390, height: 844 } : { width: 1919, height: 909 }

export async function campanha(playwright: Pw, baseURL: string, nomes: string[], nome = 'Porto Cinza') {
  const novo = async (conta: Account) => new Api(await playwright.request.newContext({ baseURL, storageState: conta.state }))
  const contaDoMestre = await createAccount(playwright, baseURL, 'mestre'), mestre = await novo(contaDoMestre)
  const { id } = await mestre.call<{ id: string }>('POST', '/campaigns', { name: nome })
  const { code } = await mestre.call<{ code: string }>('GET', '/campaigns/' + id)
  const jogadores: Jogador[] = []
  for (const nome of nomes) {
    const conta = await createAccount(playwright, baseURL, 'jogador'), api = await novo(conta)
    await api.call('POST', '/campaigns/join', { code })
    const { id: ficha } = await api.ready(recruit(nome))
    await api.call('POST', `/campaigns/${id}/characters`, { characterId: ficha })
    jogadores.push({ api, ficha, conta })
  }
  return { id, mestre, contaDoMestre, jogadores }
}
export const rolar = (j: Jogador, id: string, mudanca: object = {}) => j.api.call('POST', `/characters/${j.ficha}/rolls`, {
  id, test: 'Luta', set: 'circuito', total: 21, only: null, hidden: false,
  dice: [{ faces: 20, value: 17, kept: true }, { faces: 6, value: 4, kept: true }, { faces: 8, value: 1, kept: false }, { faces: 4, value: 3, kept: false }], ...mudanca,
})
/** A aba Jogar, já ouvindo a campanha e com a caixa em 3D. */
export async function abrirJogar(browser: Browser, j: Jogador, projeto: string) {
  const contexto = await browser.newContext({ storageState: j.conta.state, viewport: tamanho(projeto) })
  const page = await contexto.newPage()
  const ouvindo = page.waitForResponse(r => r.url().endsWith('/rolls') && r.request().method() === 'GET', { timeout: 40_000 })
  await page.goto(`/ficha/${j.ficha}?aba=jogar`, { timeout: 60_000 })
  expect((await ouvindo).status()).toBe(200)
  await page.locator('.jogar-ritual').scrollIntoViewIfNeeded()
  await expect(page.locator('.jogar-ritual canvas')).toBeVisible({ timeout: 20_000 })
  return page
}
/** As etiquetas da caixa da aba Jogar. */
export const pessoas = (page: Page) => page.locator('.jogar-ritual > .dv-caixa-campanha .dv-caixa-pessoas li')
/** Com `E2E_CAPTURAS=<pasta>`, guarda a imagem da página ou só de uma parte. */
export async function foto(page: Page, projeto: string, nome: string, so?: string) {
  const pasta = process.env.E2E_CAPTURAS
  if (pasta) await (so ? page.locator(so).first() : page).screenshot({ path: join(pasta, `${projeto}-${nome}.png`) })
}
/** O que o servidor manda à conta, sem o site no meio: o que chega aqui, um jogador curioso consegue ler. */
export async function escutar(baseURL: string, conta: Account, id: string) {
  const parar = new AbortController(), ouvido = { cru: '', parar: () => parar.abort() }
  const cookie = conta.state.cookies.map(c => `${c.name}=${c.value}`).join('; ')
  const resposta = await fetch(`${baseURL}/api/campaigns/${id}/rolls`, { headers: { cookie }, signal: parar.signal })
  expect(resposta.status).toBe(200)
  void (async () => { for await (const parte of resposta.body!.pipeThrough(new TextDecoderStream())) ouvido.cru += parte })().catch(() => {})
  await expect.poll(() => ouvido.cru).toContain('retry:')
  return ouvido
}
