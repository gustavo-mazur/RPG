import { randomUUID } from 'node:crypto'
import type { APIRequestContext, Page, PlaywrightWorkerArgs } from '@playwright/test'
import { expect, saved, test, type Api, type Ficha } from './support/fixtures'
import { recruit } from './support/sheets'

type Link = { id: string; token: string }

/** Cartão da lista de personagens pelo nome (único em cada teste). */
const card = (page: Page, name: string) =>
  page.locator('section.painel').filter({ has: page.locator('strong', { hasText: new RegExp('^' + name + '$') }) })

async function openLibrary(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
}

/** Leitor sem sessão, como o mestre: só carrega o segredo do link. */
async function reader(playwright: PlaywrightWorkerArgs['playwright'], baseURL: string, token: string): Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL, storageState: { cookies: [], origins: [] },
    extraHTTPHeaders: { 'X-RPG': '1', Authorization: 'Bearer ' + token },
  })
}

/** Ficha pronta, com uma ação no histórico e um link de leitura emitido. */
async function usedSheet(api: Api, name: string) {
  const ready = await api.ready(recruit(name))
  const ficha = await api.act(ready, { pe: 5 }, 'PE 8 → 5')
  const link = await api.call<Link>('POST', `/characters/${ficha.id}/shares`, {})
  return { ficha, link }
}

test.describe('Duplicar ficha', () => {
  test('a cópia traz a ficha, mas não o histórico nem o link de leitura', async ({ page, api, playwright, baseURL }) => {
    const name = 'Duplicada ' + randomUUID().slice(0, 6)
    const { ficha, link } = await usedSheet(api, name)
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['PE 8 → 5', 'Criação concluída'])

    await openLibrary(page)
    await card(page, name).getByRole('button', { name: 'Duplicar' }).tap()

    // A interface abre a cópia, já como ficha em jogo.
    await expect(saved(page)).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Cópia de ' + name })).toBeVisible()
    const copyId = new URL(page.url()).hash.replace('#ficha=', '')
    expect(copyId).toMatch(/^[0-9a-f-]{36}$/)
    expect(copyId).not.toBe(ficha.id)

    const copy = await api.get(copyId)
    expect(copy).toMatchObject({ name: 'Cópia de ' + name, active: true, revision: 0 })
    expect(copy.sheet).toMatchObject({ pe: 5, pv: 17, overload: 0, name: 'Cópia de ' + name })
    expect(copy.sheet.abilities).toEqual(ficha.sheet.abilities)
    // Sem histórico e sem link: nada do original acompanha a cópia.
    expect(await api.history(copyId)).toEqual([])
    expect(await api.call<unknown[]>('GET', `/characters/${copyId}/shares`)).toEqual([])
    await page.getByRole('button', { name: 'Menu da ficha' }).tap()
    await expect(page.getByText('Nenhuma ação registrada.')).toBeVisible()
    await expect(page.locator('.share .sheet-foot')).toHaveCount(0)
    await expect(page.locator('.editor-menu').getByRole('button', { name: 'Desfazer última ação' })).toHaveCount(0)

    // O original continua como estava, com o histórico e o link válidos.
    const original = await api.get(ficha.id)
    expect(original.revision).toBe(ficha.revision)
    expect(original.sheet).toMatchObject({ name, pe: 5 })
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['PE 8 → 5', 'Criação concluída'])
    expect(await api.call<{ id: string }[]>('GET', `/characters/${ficha.id}/shares`)).toHaveLength(1)
    const guest = await reader(playwright, baseURL!, link.token)
    const shared = await guest.get('/api/shared/character')
    expect(shared.status()).toBe(200)
    expect((await shared.json()).sheet.name).toBe(name)
    await guest.dispose()

    // Mexer na cópia não toca o original.
    await api.act(copy, { pe: 1 }, 'PE 5 → 1')
    expect((await api.get(ficha.id)).sheet.pe).toBe(5)
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['PE 8 → 5', 'Criação concluída'])

    // Voltando à lista, as duas fichas aparecem.
    await page.getByRole('button', { name: 'Fichas' }).tap()
    await expect(card(page, name)).toBeVisible()
    await expect(card(page, 'Cópia de ' + name)).toBeVisible()
  })

  test('duplica um rascunho como rascunho', async ({ page, api }) => {
    const name = 'Rascunho ' + randomUUID().slice(0, 6)
    const draft = await api.draft(recruit(name))
    expect(draft.active).toBe(false)
    await openLibrary(page)
    await card(page, name).getByRole('button', { name: 'Duplicar' }).tap()
    await expect(saved(page)).toBeVisible()
    const copyId = new URL(page.url()).hash.replace('#ficha=', '')
    const copy = await api.get(copyId)
    expect(copy).toMatchObject({ name: 'Cópia de ' + name, active: false })
    expect(await api.history(copyId)).toEqual([])
  })
})

test.describe('Excluir ficha', () => {
  test('cancelar a exclusão não apaga nada; confirmar apaga a ficha, o histórico e o link', async ({ page, api, playwright, baseURL }) => {
    const name = 'Excluída ' + randomUUID().slice(0, 6)
    const { ficha, link } = await usedSheet(api, name)
    const other = await api.ready(recruit('Vizinha ' + randomUUID().slice(0, 6)))
    await openLibrary(page)
    const target = card(page, name)
    await expect(target).toBeVisible()

    // Cancelar: a pergunta cita o nome e o histórico, e nada muda.
    const dialogs: string[] = []
    page.once('dialog', dialog => { dialogs.push(dialog.message()); void dialog.dismiss() })
    await target.getByRole('button', { name: 'Excluir' }).tap()
    await expect.poll(() => dialogs).toEqual([`Excluir ${name} e todo o seu histórico?`])
    await expect(target).toBeVisible()
    expect((await api.get(ficha.id)).sheet.pe).toBe(5)
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['PE 8 → 5', 'Criação concluída'])
    expect(await api.call<unknown[]>('GET', `/characters/${ficha.id}/shares`)).toHaveLength(1)

    // Confirmar: some da lista e do servidor.
    page.once('dialog', dialog => { dialogs.push(dialog.message()); void dialog.accept() })
    await target.getByRole('button', { name: 'Excluir' }).tap()
    await expect(target).toHaveCount(0)
    expect(dialogs).toHaveLength(2)
    await api.call('GET', '/characters/' + ficha.id, undefined, 404)
    await api.call('GET', `/characters/${ficha.id}/actions`, undefined, 404)
    await api.call('GET', `/characters/${ficha.id}/shares`, undefined, 404)
    const list = await api.call<Ficha[]>('GET', '/characters')
    expect(list.map(c => c.id)).not.toContain(ficha.id)
    expect(list.map(c => c.id)).toContain(other.id)
    await expect(card(page, other.name)).toBeVisible()

    // O link de leitura da ficha apagada deixa de abrir.
    const guest = await reader(playwright, baseURL!, link.token)
    expect((await guest.get('/api/shared/character')).status()).toBe(404)
    await guest.dispose()
    // Recarregar a lista confirma que a exclusão foi gravada.
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    await expect(card(page, other.name)).toBeVisible()
    await expect(card(page, name)).toHaveCount(0)
  })

  test('um rascunho sem nome é identificado como “este rascunho” na pergunta', async ({ page, api }) => {
    const draft = await api.draft()
    await openLibrary(page)
    const cards = page.locator('section.painel').filter({ has: page.locator('strong', { hasText: 'Novo personagem' }) })
    // count() não espera a lista carregar.
    await expect(cards.first()).toBeVisible()
    const before = await cards.count()
    const dialogs: string[] = []
    page.once('dialog', dialog => { dialogs.push(dialog.message()); void dialog.dismiss() })
    await cards.first().getByRole('button', { name: 'Excluir' }).tap()
    await expect.poll(() => dialogs).toEqual(['Excluir este rascunho e todo o seu histórico?'])
    await expect(cards).toHaveCount(before)
    expect((await api.get(draft.id)).id).toBe(draft.id)
  })
})
