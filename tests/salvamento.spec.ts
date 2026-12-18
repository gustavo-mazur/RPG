import type { Page, Route } from '@playwright/test'
import { alerts, expect, openFicha, saved, statusBar, test, totals } from './support/fixtures'

// Falhas de rede provocadas de propósito pelos testes aparecem no console do Chromium.
const induced = /net::ERR_(CONNECTION_RESET|INTERNET_DISCONNECTED|FAILED)/
const tab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name, exact: true })
const waiting = (page: Page) => page.getByRole('status').filter({ hasText: 'Aguardando reconexão' })
const nameField = (page: Page) => page.getByLabel('Nome', { exact: true })

async function openIdentity(page: Page) {
  await page.locator('summary').filter({ hasText: 'Identidade e motivação' }).tap()
  await expect(nameField(page)).toBeVisible()
}
async function castVendaval(page: Page) {
  await tab(page, 'Essência').tap()
  await page.locator('summary').filter({ hasText: 'Vendaval · 3 PE' }).tap()
  await page.getByRole('button', { name: 'Conjurar', exact: true }).tap()
  await expect(page.getByText('PE 8 → 5 · Sobrecarga 0 → 0')).toBeVisible()
  await page.getByRole('button', { name: 'Confirmar conjuração' }).tap()
}
/** Fila de pendências guardada no IndexedDB (idb-keyval), por conta e ficha. */
const queued = (page: Page) => page.evaluate(() => new Promise<unknown[]>((resolve, reject) => {
  const open = indexedDB.open('keyval-store')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const db = open.result
    if (!db.objectStoreNames.contains('keyval')) { resolve([]); return }
    const store = db.transaction('keyval').objectStore('keyval')
    const keys = store.getAllKeys()
    const values = store.getAll()
    values.onsuccess = () => resolve((keys.result as string[]).flatMap((k, i) =>
      String(k).startsWith('rpg:') ? (values.result[i] as unknown[]) : []))
    values.onerror = () => reject(values.error)
  }
}))

test.describe('Teste decisivo: a resposta se perde depois de gravar', () => {
  /** Deixa o pedido chegar ao servidor e derruba a resposta, só na primeira tentativa. */
  async function loseFirstResponse(page: Page, match: string) {
    const bodies: string[] = []
    let release!: () => void
    const lost = new Promise<void>(resolve => { release = resolve })
    await page.route(match, async (route: Route) => {
      if (route.request().method() === 'GET') return route.continue()
      bodies.push(route.request().postData() ?? '')
      if (bodies.length > 1) return route.continue()
      const response = await route.fetch()
      expect(response.ok(), 'o servidor deve gravar na primeira tentativa').toBe(true)
      await route.abort('connectionreset')
      release()
    })
    return { bodies, lost }
  }

  test('3 PE a partir de 8: reenvio automático deixa 5 PE e um único registro', async ({ page, api, guard }) => {
    guard.allow(induced)
    const ficha = await api.ready()
    expect(ficha.sheet.pe).toBe(8)
    await openFicha(page, ficha.id)
    const probe = await loseFirstResponse(page, '**/api/characters/*/actions')

    await castVendaval(page)
    await probe.lost

    // O servidor já gravou o gasto, mas o celular não sabe.
    const gravada = await api.get(ficha.id)
    expect(gravada.sheet.pe).toBe(5)
    expect(gravada.revision).toBe(ficha.revision + 1)
    await expect(waiting(page)).toBeVisible()
    await expect(alerts(page)).toContainText('Alterações pendentes')

    // O reenvio automático (5 s) usa o mesmo identificador e não grava de novo.
    await expect(saved(page)).toBeVisible({ timeout: 20_000 })
    await expect(totals(page, 'PE')).toHaveText('PE 5/8')
    expect(probe.bodies).toHaveLength(2)
    expect(probe.bodies[1]).toBe(probe.bodies[0])
    expect(JSON.parse(probe.bodies[0]).operationId).toMatch(/^[0-9a-f-]{36}$/)

    const final = await api.get(ficha.id)
    expect(final.sheet.pe).toBe(5)
    expect(final.revision).toBe(ficha.revision + 1)
    const entries = (await api.history(ficha.id)).filter(e => e.action.startsWith('Conjurar'))
    expect(entries.map(e => e.action)).toEqual(['Conjurar Vendaval · Sucesso · −3 PE'])

    // A tela mostra o mesmo histórico: uma só linha de conjuração.
    await page.getByRole('button', { name: 'Menu da ficha' }).tap()
    await expect(page.locator('.editor-menu p').filter({ hasText: /^Conjurar Vendaval/ })).toHaveCount(1)
    expect(await queued(page)).toEqual([])
  })

  test('o mesmo acontece quando o celular recarrega antes de reenviar', async ({ page, api, guard }) => {
    guard.allow(induced)
    page.on('dialog', dialog => { void dialog.accept() })
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    const probe = await loseFirstResponse(page, '**/api/characters/*/actions')

    await castVendaval(page)
    await probe.lost
    await expect(waiting(page)).toBeVisible()
    expect((await queued(page)).length).toBe(1)
    expect((await api.get(ficha.id)).sheet.pe).toBe(5)

    await page.reload()
    await expect(saved(page)).toBeVisible({ timeout: 20_000 })
    await expect(totals(page, 'PE')).toHaveText('PE 5/8')
    expect(probe.bodies).toHaveLength(2)
    expect(probe.bodies[1]).toBe(probe.bodies[0])
    const final = await api.get(ficha.id)
    expect(final.sheet.pe).toBe(5)
    expect(final.revision).toBe(ficha.revision + 1)
    expect((await api.history(ficha.id)).filter(e => e.action.startsWith('Conjurar'))).toHaveLength(1)
    expect(await queued(page)).toEqual([])
  })

  test('a edição de um campo também não duplica nem se perde', async ({ page, api, guard }) => {
    guard.allow(induced)
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    const probe = await loseFirstResponse(page, '**/api/characters/*')
    await openIdentity(page)
    await nameField(page).fill('Vento Forte')
    await probe.lost
    await expect(waiting(page)).toBeVisible()
    await expect(saved(page)).toBeVisible({ timeout: 20_000 })
    const final = await api.get(ficha.id)
    expect(final.sheet.name).toBe('Vento Forte')
    expect(final.revision).toBe(ficha.revision + 1)
  })
})

test.describe('Sem conexão', () => {
  test('mostra “Aguardando reconexão”, mantém a alteração e salva ao voltar', async ({ page, context, api, guard }) => {
    guard.allow(induced)
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await openIdentity(page)

    await context.setOffline(true)
    await nameField(page).fill('Vento Offline')
    await expect(waiting(page)).toBeVisible()
    await expect(alerts(page)).toContainText('Alterações pendentes')
    await expect(page.getByRole('button', { name: 'Tentar novamente' })).toBeVisible()

    // A alteração continua na tela e foi guardada no aparelho; o servidor ainda não a conhece.
    await expect(nameField(page)).toHaveValue('Vento Offline')
    expect(await queued(page)).toHaveLength(1)
    expect((await api.get(ficha.id)).sheet.name).toBe('Vento')

    // Uma segunda edição offline entra na fila depois da primeira (a primeira pode já ter chegado ao servidor).
    await nameField(page).fill('Vento Offline 2')
    await expect(waiting(page)).toBeVisible()
    expect(await queued(page)).toHaveLength(2)

    await context.setOffline(false)
    await expect(saved(page)).toBeVisible({ timeout: 20_000 })
    expect(await queued(page)).toEqual([])
    const final = await api.get(ficha.id)
    expect(final.sheet.name).toBe('Vento Offline 2')
    expect(final.revision).toBe(ficha.revision + 2)
    await expect(alerts(page)).toHaveCount(0)
  })

  test('uma ação feita sem conexão é enviada uma única vez ao reconectar', async ({ page, context, api, guard }) => {
    guard.allow(induced)
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await context.setOffline(true)
    await page.getByRole('button', { name: /Pontos de Esforço/ }).tap()
    await page.getByLabel('Quantidade').fill('3')
    await page.getByRole('button', { name: 'Confirmar', exact: true }).tap()
    await expect(waiting(page)).toBeVisible()
    expect((await api.get(ficha.id)).sheet.pe).toBe(8)
    await context.setOffline(false)
    await expect(saved(page)).toBeVisible({ timeout: 20_000 })
    await expect(totals(page, 'PE')).toHaveText('PE 5/8')
    expect((await api.get(ficha.id)).sheet.pe).toBe(5)
    expect((await api.history(ficha.id)).filter(e => e.action === 'PE 8 → 5')).toHaveLength(1)
  })

  test('pendências sobrevivem ao recarregamento da página e são enviadas', async ({ page, api, guard }) => {
    guard.allow(induced)
    page.on('dialog', dialog => { void dialog.accept() })
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await openIdentity(page)
    // Falha de rede apenas para gravações da ficha (a página e a leitura continuam disponíveis).
    await page.route('**/api/characters/*', route =>
      route.request().method() === 'PATCH' ? route.abort('internetdisconnected') : route.continue())
    await nameField(page).fill('Vento Guardado')
    await expect(waiting(page)).toBeVisible()
    expect(await queued(page)).toHaveLength(1)
    await page.unroute('**/api/characters/*')

    await page.reload()
    await expect(saved(page)).toBeVisible({ timeout: 20_000 })
    await openIdentity(page)
    await expect(nameField(page)).toHaveValue('Vento Guardado')
    expect((await api.get(ficha.id)).sheet.name).toBe('Vento Guardado')
    expect(await queued(page)).toEqual([])
  })
})

test.describe('Duas abas', () => {
  test('a segunda aba, com revisão antiga, recebe conflito e não sobrescreve', async ({ page, context, api, guard }) => {
    guard.allow(/status of 409[^[]*\[[^\]]*\/api\/characters\//)
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    const second = await context.newPage()
    guard.attach(second)
    await openFicha(second, ficha.id)

    // A primeira aba salva primeiro.
    await openIdentity(page)
    await nameField(page).fill('Nome da aba A')
    await expect(saved(page)).toBeVisible()
    expect((await api.get(ficha.id)).revision).toBe(ficha.revision + 1)

    // A segunda ainda parte da revisão antiga.
    await openIdentity(second)
    await nameField(second).fill('Nome da aba B')
    await expect(statusBar(second)).toHaveText('Falha ao salvar')
    await expect(alerts(second)).toContainText('A ficha mudou em outra sessão')
    await expect(second.getByRole('button', { name: 'Usar versão do servidor' })).toBeVisible()
    await expect(second.getByRole('button', { name: 'Baixar cópia local' })).toBeVisible()
    // Depois do conflito a ficha fica bloqueada para edição nessa aba.
    await expect(nameField(second)).toBeDisabled()

    const final = await api.get(ficha.id)
    expect(final.sheet.name).toBe('Nome da aba A')
    expect(final.revision).toBe(ficha.revision + 1)

    // Descartar a cópia local abre a versão do servidor.
    second.once('dialog', dialog => { void dialog.accept() })
    await second.getByRole('button', { name: 'Usar versão do servidor' }).tap()
    await expect(saved(second)).toBeVisible()
    await openIdentity(second)
    await expect(nameField(second)).toHaveValue('Nome da aba A')
    await expect(nameField(second)).toBeEnabled()
    expect(await queued(second)).toEqual([])
  })

  test('uma ação gasta na aba desatualizada não é aplicada', async ({ page, context, api, guard }) => {
    guard.allow(/status of 409[^[]*\[[^\]]*\/api\/characters\//)
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    const second = await context.newPage()
    guard.attach(second)
    await openFicha(second, ficha.id)

    await page.getByRole('button', { name: /Pontos de Esforço/ }).tap()
    await page.getByLabel('Quantidade').fill('2')
    await page.getByRole('button', { name: 'Confirmar', exact: true }).tap()
    await expect(totals(page, 'PE')).toHaveText('PE 6/8')
    await expect(saved(page)).toBeVisible()

    await second.getByRole('button', { name: /Pontos de Esforço/ }).tap()
    await second.getByLabel('Quantidade').fill('5')
    await second.getByRole('button', { name: 'Confirmar', exact: true }).tap()
    await expect(statusBar(second)).toHaveText('Falha ao salvar')
    await expect(alerts(second)).toContainText('A ficha mudou em outra sessão')
    // No conflito a ficha é somente leitura de verdade: sem controles de edição.
    await expect(second.getByRole('button', { name: /Pontos de Esforço/ })).toBeDisabled()
    await expect(second.getByRole('button', { name: 'Desfazer última ação' })).toHaveCount(0)

    const final = await api.get(ficha.id)
    expect(final.sheet.pe).toBe(6)
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['PE 8 → 6', 'Criação concluída'])
  })
})
