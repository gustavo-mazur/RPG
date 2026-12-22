import { randomUUID } from 'node:crypto'
import type { Page } from '@playwright/test'
import { alerts, createAccount, expect, guestContext, openFicha, test, totals } from './support/fixtures'

const missing = /status of 404[^[]*\[[^\]]*\/api\//

test.describe('Link de leitura do mestre', () => {
  test('lê sem login, sem controles de edição, atualiza sozinho e deixa de abrir após revogar', async ({ page, browser, api, guard }) => {
    guard.allow(missing)
    const ficha = await api.ready()
    await openFicha(page, ficha.id)

    // O jogador gera o link pela interface.
    await page.getByRole('button', { name: 'Menu da ficha' }).tap()
    await page.getByRole('button', { name: 'Gerar link de leitura' }).tap()
    const link = await page.getByLabel('Link de leitura').inputValue()
    expect(link).toMatch(/\/#ler=[\w-]{43}$/)
    const token = link.split('#ler=')[1]

    // O mestre abre em um contexto sem sessão.
    const guest = await guestContext(browser)
    const mestre = await guest.newPage()
    guard.attach(mestre)
    const polls: string[] = []
    const headers: Record<string, string>[] = []
    mestre.on('request', request => {
      if (request.url().includes('/api/shared/character')) {
        polls.push(request.url())
        headers.push(request.headers())
      }
    })
    const first = mestre.waitForResponse(r => r.url().includes('/api/shared/character'))
    await mestre.clock.install()
    await mestre.goto(link)
    const response = await first
    expect(response.status()).toBe(200)
    expect(response.headers()['cache-control']).toMatch(/no-store/)

    await expect(mestre.getByRole('heading', { level: 1, name: 'Vento' })).toBeVisible()
    await expect(mestre.getByText('Somente leitura')).toBeVisible()
    await expect(totals(mestre, 'PE')).toHaveText('PE 8/8')
    await expect(totals(mestre, 'PV')).toHaveText('PV 17/17')
    // O segredo viaja em cabeçalho, não no endereço da API.
    expect(polls[0]).not.toContain(token)
    expect(headers[0]['authorization']).toBe('Bearer ' + token)
    expect((await guest.cookies()).filter(c => c.name === 'rpg_sid')).toEqual([])

    // Nenhum controle de edição aparece.
    for (const name of ['Menu da ficha', 'Desfazer última ação', 'Concluir criação', 'Fichas']) {
      await expect(mestre.getByRole('button', { name })).toHaveCount(0)
    }
    await expect(mestre.getByText('Toque no recurso para ajustar o saldo.')).toHaveCount(0)
    await expect(mestre.getByRole('button', { name: /Pontos de Esforço/ })).toBeDisabled()
    await expect(mestre.getByRole('button', { name: /Pontos de Vida/ })).toBeDisabled()
    await mestre.locator('summary').filter({ hasText: 'Identidade e motivação' }).tap()
    await expect(mestre.getByLabel('Nome', { exact: true })).toBeDisabled()
    await expect(mestre.getByLabel('Motivação')).toBeDisabled()
    await expect(mestre.getByRole('button', { name: /Confirmar/ })).toHaveCount(0)

    const nav = mestre.getByRole('navigation', { name: 'Seções da ficha' })
    await nav.getByRole('button', { name: 'Testes', exact: true }).tap()
    await mestre.locator('summary').filter({ hasText: 'Reflexos' }).tap()
    await expect(mestre.getByText('Perícia usada para se esquivar de alvos.')).toBeVisible()
    await expect(mestre.getByRole('button', { name: 'Dados físicos' })).toHaveCount(0)
    await expect(mestre.getByRole('button', { name: 'Rolar', exact: true })).toHaveCount(0)
    await nav.getByRole('button', { name: 'Combate', exact: true }).tap()
    for (const name of ['Nova rodada', 'Nova cena', 'Condição', 'Ajuste']) {
      await expect(mestre.getByRole('button', { name })).toHaveCount(0)
    }
    await nav.getByRole('button', { name: 'Essência', exact: true }).tap()
    for (const name of ['Nova manifestação', 'Conjurar']) {
      await expect(mestre.getByRole('button', { name })).toHaveCount(0)
    }
    await nav.getByRole('button', { name: 'Mochila', exact: true }).tap()
    for (const name of ['Item preparado', 'Item carregado', 'Implante', 'Proficiência']) {
      await expect(mestre.getByRole('button', { name })).toHaveCount(0)
    }
    await nav.getByRole('button', { name: 'Resumo', exact: true }).tap()

    // O link não dá poder de escrita: nem pela API, nem sem sessão.
    for (const [method, path] of [['PATCH', '/api/characters/' + ficha.id], ['POST', `/api/characters/${ficha.id}/actions`],
      ['DELETE', '/api/characters/' + ficha.id], ['GET', '/api/characters/' + ficha.id]] as const) {
      const attempt = await mestre.request.fetch(path, {
        method, headers: { 'X-RPG': '1', Authorization: 'Bearer ' + token },
        data: method === 'GET' || method === 'DELETE' ? undefined : { revision: 0, operationId: randomUUID() },
      })
      expect(attempt.status(), method + ' ' + path).toBe(401)
    }
    expect((await api.get(ficha.id)).revision).toBe(ficha.revision)

    // Atualização automática: o jogador gasta 3 PE e a página do mestre muda sozinha.
    await mestre.evaluate(() => { (window as unknown as { __mesmaPagina: number }).__mesmaPagina = 1 })
    const gasto = await api.act(ficha, { pe: 5 }, 'PE 8 → 5')
    expect(gasto.sheet.pe).toBe(5)
    // Com a aba escondida nada é consultado; ao voltar, a ficha se atualiza na hora.
    const visibility = (state: string) => mestre.evaluate(value => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => value })
      document.dispatchEvent(new Event('visibilitychange', { bubbles: true }))
    }, state)
    await visibility('hidden')
    const quiet = polls.length
    await mestre.clock.runFor(95_000)
    expect(polls.length).toBe(quiet)
    await visibility('visible')
    await expect(totals(mestre, 'PE')).toHaveText('PE 5/8')
    // Com a aba visível, uma consulta a cada 30 s.
    await api.act(gasto, { pe: 4 }, 'PE 5 → 4')
    const before = polls.length
    await mestre.clock.runFor(31_000)
    await expect(totals(mestre, 'PE')).toHaveText('PE 4/8')
    expect(polls.length - before).toBeLessThanOrEqual(2)
    expect(await mestre.evaluate(() => (window as unknown as { __mesmaPagina?: number }).__mesmaPagina)).toBe(1)
    expect(polls.length).toBeGreaterThanOrEqual(2)

    // Revogar pela interface do jogador.
    await page.getByRole('button', { name: 'Revogar' }).tap()
    await expect(page.getByRole('status').filter({ hasText: 'Link revogado.' })).toBeVisible()
    expect(await api.call<unknown[]>('GET', `/characters/${ficha.id}/shares`)).toEqual([])

    // A página já aberta percebe na próxima consulta e a ficha some.
    await mestre.clock.runFor(31_000)
    await expect(mestre.getByText('Link inválido ou revogado.')).toBeVisible()
    // Depois de revogado, a página para de consultar.
    const ended = polls.length
    await mestre.clock.runFor(95_000)
    expect(polls.length).toBe(ended)
    await expect(mestre.getByRole('heading', { level: 1, name: 'Vento' })).toHaveCount(0)

    // E o endereço deixa de abrir em uma visita nova.
    const novo = await (await guestContext(browser)).newPage()
    guard.attach(novo)
    await novo.goto(link)
    await expect(novo.getByText('Link inválido ou revogado.')).toBeVisible()
    await expect(novo.getByText('Vento')).toHaveCount(0)
    await guest.close()
    await novo.context().close()
  })

  test('um link inventado ou de formato errado não abre nada', async ({ browser, guard }) => {
    guard.allow(missing)
    const context = await guestContext(browser)
    const page = await context.newPage()
    guard.attach(page)
    await page.goto('/#ler=' + 'a'.repeat(43))
    await expect(page.getByText('Link inválido ou revogado.')).toBeVisible()
    await page.goto('/#ler=curto')
    await page.reload()
    await expect(page.getByText('Link inválido ou revogado.')).toBeVisible()
    await context.close()
  })
})

test.describe('Isolamento entre contas', () => {
  test('outra conta não abre a ficha pelo endereço #ficha=ID', async ({ browser, playwright, baseURL, page, api, guard }) => {
    guard.allow(missing)
    const ficha = await api.ready()
    // O dono vê a ficha normalmente.
    await openFicha(page, ficha.id)
    await expect(page.getByRole('heading', { level: 1, name: 'Vento' })).toBeVisible()

    const outra = await createAccount(playwright, baseURL!, 'intrusa')
    const context = await browser.newContext({ storageState: outra.state })
    const intrusa = await context.newPage()
    guard.attach(intrusa)
    await intrusa.goto('/#ficha=' + ficha.id)
    await expect(alerts(intrusa)).toHaveText('Personagem não encontrado.')
    await expect(intrusa.getByText('Vento')).toHaveCount(0)
    await expect(intrusa.getByRole('navigation', { name: 'Seções da ficha' })).toHaveCount(0)
    await expect(intrusa.locator('.se-totals')).toHaveCount(0)

    // A biblioteca dela está vazia e a API recusa todos os caminhos da ficha alheia.
    await intrusa.goto('/')
    await intrusa.reload()
    await expect(intrusa.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    await expect(intrusa.getByRole('heading', { name: 'Seu primeiro recruta' })).toBeVisible()
    await expect(intrusa.getByText('Vento')).toHaveCount(0)
    const alheia = await context.request.fetch('/api/characters', { headers: { 'X-RPG': '1' } })
    expect(await alheia.json()).toEqual([])
    const id = ficha.id
    const body = { revision: ficha.revision, operationId: randomUUID(), sheet: { ...ficha.sheet, name: 'Invadida' } }
    for (const [method, path, data] of [
      ['GET', `/api/characters/${id}`, undefined], ['PATCH', `/api/characters/${id}`, body],
      ['POST', `/api/characters/${id}/actions`, { ...body, action: 'Invasão' }],
      ['GET', `/api/characters/${id}/actions`, undefined], ['POST', `/api/characters/${id}/shares`, {}],
      ['GET', `/api/characters/${id}/shares`, undefined], ['POST', `/api/characters/${id}/duplicate`, {}],
      ['DELETE', `/api/characters/${id}`, undefined],
    ] as const) {
      const attempt = await context.request.fetch(path, { method, data, headers: { 'X-RPG': '1' } })
      expect(attempt.status(), method + ' ' + path).toBe(404)
    }
    const intacta = await api.get(id)
    expect(intacta.sheet.name).toBe('Vento')
    expect(intacta.revision).toBe(ficha.revision)

    // Sem login, o mesmo endereço leva à tela de entrada.
    const anonimo = await (await guestContext(browser)).newPage()
    guard.attach(anonimo)
    await anonimo.goto('/#ficha=' + id)
    await expect(anonimo.getByRole('heading', { name: 'Entrar' })).toBeVisible()
    await expect(anonimo.getByText('Vento')).toHaveCount(0)
    await anonimo.context().close()
    await context.close()
  })
})
