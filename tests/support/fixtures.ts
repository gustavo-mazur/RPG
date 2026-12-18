import { randomUUID } from 'node:crypto'
import {
  expect, test as base, type APIRequestContext, type Browser, type BrowserContext, type Page, type PlaywrightWorkerArgs,
} from '@playwright/test'
import { recruit, type SheetJson } from './sheets'

type StorageState = Awaited<ReturnType<APIRequestContext['storageState']>>
export type Account = { name: string; email: string; password: string; state: StorageState }
export type Ficha = {
  id: string; name: string; active: boolean; revision: number; version: string; sheet: SheetJson
}
export type LogEntry = { id: string; action: string; createdAt: string; canUndo: boolean }

export const password = 'senha-de-teste-e2e'
export const uniqueEmail = (label: string) => `e2e-${label}-${randomUUID().slice(0, 8)}@example.org`

/** Cria uma conta pela API e guarda o cookie de sessão. */
export async function createAccount(playwright: PlaywrightWorkerArgs['playwright'], baseURL: string, label: string): Promise<Account> {
  // storageState vazio de propósito: sem isso o contexto herda a sessão do teste e o cadastro
  // revoga essa sessão (a API apaga a sessão que acompanha o pedido de cadastro).
  const ctx = await playwright.request.newContext({
    baseURL, extraHTTPHeaders: { 'X-RPG': '1' }, storageState: { cookies: [], origins: [] },
  })
  const account = { name: 'Jogadora ' + label, email: uniqueEmail(label), password }
  const response = await ctx.post('/api/auth/register', { data: account })
  expect(response.ok(), 'cadastro pela API: ' + await response.text()).toBe(true)
  const state = await ctx.storageState()
  await ctx.dispose()
  return { ...account, state }
}

/** Cliente da API autenticado, usado para montar cenários e conferir o que foi gravado. */
export class Api {
  constructor(readonly ctx: APIRequestContext) {}

  async call<T>(method: string, path: string, data?: unknown, status?: number): Promise<T> {
    const response = await this.ctx.fetch('/api' + path, { method, data, headers: { 'X-RPG': '1' } })
    const detail = `${method} ${path} → ${response.status()}: ${await response.text()}`
    if (status === undefined) expect(response.ok(), detail).toBe(true)
    else expect(response.status(), detail).toBe(status)
    return await response.json() as T
  }

  /** Rascunho vazio ou, com `sheet`, já preenchido. */
  async draft(sheet?: SheetJson) {
    let ficha = await this.call<Ficha>('POST', '/characters', {})
    if (sheet) {
      ficha = await this.call<Ficha>('PATCH', '/characters/' + ficha.id, {
        revision: ficha.revision, operationId: randomUUID(), sheet,
      })
    }
    return ficha
  }

  /** Ficha concluída e pronta para jogar. */
  async ready(sheet: SheetJson = recruit()) {
    const ficha = await this.draft(sheet)
    return this.call<Ficha>('POST', `/characters/${ficha.id}/complete`, {
      revision: ficha.revision, operationId: randomUUID(),
    })
  }

  get(id: string) { return this.call<Ficha>('GET', '/characters/' + id) }
  history(id: string) { return this.call<LogEntry[]>('GET', `/characters/${id}/actions`) }

  /** Grava uma ação de jogo, como a interface faria. */
  async act(ficha: Ficha, change: SheetJson, action: string) {
    return this.call<Ficha>('POST', `/characters/${ficha.id}/actions`, {
      revision: ficha.revision, operationId: randomUUID(), sheet: { ...ficha.sheet, ...change }, action,
    })
  }
}

const accounts = new Map<string, Promise<Account>>()

type Guard = { allow(pattern: RegExp): void; attach(page: Page): void; errors: string[] }

// O 401 de /api/auth/me sem sessão é esperado em algumas versões do aplicativo; nada mais é perdoado
// sem que o teste diga isso com `guard.allow`.
const defaultAllowed = [/status of 401[^[]*\[[^\]]*\/api\/auth\/me\]/]

export const test = base.extend<{ account: Account; api: Api; guard: Guard }>({
  // Uma conta por arquivo de teste, criada na primeira vez que um teste do arquivo precisa dela.
  account: async ({ playwright, baseURL }, use, testInfo) => {
    const key = testInfo.file
    if (!accounts.has(key)) {
      accounts.set(key, createAccount(playwright, baseURL!, testInfo.file.split(/[\\/]/).pop()!.replace(/\W.*/, '')))
    }
    await use(await accounts.get(key)!)
  },
  storageState: async ({ account }, use) => { await use(account.state) },
  api: async ({ playwright, baseURL, account }, use) => {
    const ctx = await playwright.request.newContext({ baseURL, storageState: account.state })
    await use(new Api(ctx))
    await ctx.dispose()
  },
  guard: [async ({ page }, use) => {
    const errors: string[] = []
    const allowed = [...defaultAllowed]
    const attach = (target: Page) => {
      target.on('console', message => {
        if (message.type() === 'error') errors.push(`${message.text()} [${message.location().url}]`)
      })
      target.on('pageerror', error => errors.push('pageerror: ' + error.message))
    }
    attach(page)
    await use({ allow: pattern => { allowed.push(pattern) }, attach, errors })
    const unexpected = errors.filter(line => !allowed.some(pattern => pattern.test(line)))
    expect(unexpected, 'erros no console').toEqual([])
  }, { auto: true }],
})

export { expect }

/** Contexto novo, sem cookies (visitante). */
export async function guestContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({ storageState: { cookies: [], origins: [] } })
}

export const saved = (page: Page) => page.getByRole('status').filter({ hasText: 'Alterações salvas' })
export const statusBar = (page: Page) => page.getByRole('status').filter({ hasText: /Alterações salvas|Salvando|Aguardando reconexão|Falha ao salvar|Abrindo/ })

/** Abre a ficha pelo endereço e espera o carregamento terminar. */
export async function openFicha(page: Page, id: string) {
  await page.goto('/#ficha=' + id)
  await expect(saved(page)).toBeVisible()
}

/** Valor do saldo mostrado na barra de totais (ex.: "PE 8/8"). */
export const totals = (page: Page, label: 'PV' | 'PE' | 'Sobrecarga') =>
  page.locator('.se-totals').getByRole('button', { name: new RegExp('^' + label + ' ') })

/** Alertas do aplicativo, sem o anunciador de rotas que o Next.js mantém na página. */
export const alerts = (page: Page) => page.getByRole('alert').and(page.locator(':not(#__next-route-announcer__)'))
