import type { Page } from '@playwright/test'
import { recruit } from './support/sheets'
import { alerts, expect, guestContext, openFicha, saved, statusBar, test, totals } from './support/fixtures'

const tab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name, exact: true })
const confirmDialog = (page: Page) => {
  const seen: string[] = []
  page.on('dialog', dialog => { seen.push(dialog.message()); void dialog.accept() })
  return seen
}

test.describe('Recursos', () => {
  test('gasta PE, confere o saldo antes e depois e desfaz a ação', async ({ page, api }) => {
    const ficha = await api.ready()
    expect(ficha.sheet).toMatchObject({ pe: 8, pv: 17 })
    await openFicha(page, ficha.id)
    await expect(totals(page, 'PE')).toHaveText('PE 8/8')

    await page.getByRole('button', { name: /Pontos de Esforço/ }).tap()
    await expect(page.getByRole('heading', { name: 'Alterar PE' })).toBeVisible()

    // Abrir, editar e cancelar a prévia não mexe no saldo.
    await page.getByLabel('Quantidade').fill('2')
    await expect(page.getByText('PE 8 → 6')).toBeVisible()
    await page.getByRole('button', { name: 'Cancelar' }).tap()
    await expect(page.getByRole('heading', { name: 'Alterar PE' })).toHaveCount(0)
    await expect(totals(page, 'PE')).toHaveText('PE 8/8')
    expect((await api.get(ficha.id)).revision).toBe(ficha.revision)

    // Não permite gastar mais do que existe.
    await page.getByRole('button', { name: /Pontos de Esforço/ }).tap()
    await page.getByLabel('Quantidade').fill('9')
    await expect(page.getByText('Saldo insuficiente ou limite excedido.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Confirmar', exact: true })).toBeDisabled()

    await page.getByLabel('Quantidade').fill('2')
    await expect(page.getByText('PE 8 → 6')).toBeVisible()
    // O histórico é recarregado a cada revisão nova; o desfazer só enxerga a ação depois disso.
    const history = page.waitForResponse(r => /\/actions$/.test(r.url()) && r.request().method() === 'GET')
    await page.getByRole('button', { name: 'Confirmar', exact: true }).tap()
    await expect(totals(page, 'PE')).toHaveText('PE 6/8')
    await expect(saved(page)).toBeVisible()
    let gravada = await api.get(ficha.id)
    expect(gravada.sheet.pe).toBe(6)
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['PE 8 → 6', 'Criação concluída'])

    await history
    const dialogs = confirmDialog(page)
    await page.getByRole('button', { name: 'Desfazer última ação' }).tap()
    await expect(totals(page, 'PE')).toHaveText('PE 8/8')
    expect(dialogs).toEqual(['Desfazer “PE 8 → 6”?'])
    await expect(saved(page)).toBeVisible()
    gravada = await api.get(ficha.id)
    expect(gravada.sheet.pe).toBe(8)
    // O histórico não perde nada: a ação original continua e a reversão vira outra linha.
    const entries = await api.history(ficha.id)
    expect(entries.map(e => e.action)).toEqual(['Desfeita · PE 8 → 6', 'PE 8 → 6', 'Criação concluída'])
  })

  test('PV e Sobrecarga: dano, cura limitada ao máximo e alerta de limite', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await page.getByRole('button', { name: /Pontos de Vida/ }).tap()
    await page.getByLabel('Quantidade').fill('17')
    await page.getByRole('button', { name: 'Confirmar', exact: true }).tap()
    await expect(totals(page, 'PV')).toHaveText('PV 0/17')
    await expect(page.getByText('Condição crítica · 0 PV')).toBeVisible()
    await expect(saved(page)).toBeVisible()

    await page.getByRole('button', { name: /Pontos de Vida/ }).tap()
    await page.getByRole('button', { name: 'Cura' }).tap()
    await page.getByLabel('Quantidade').fill('30')
    await page.getByRole('button', { name: 'Confirmar', exact: true }).tap()
    await expect(totals(page, 'PV')).toHaveText('PV 17/17')
    await expect(saved(page)).toBeVisible()
    expect((await api.get(ficha.id)).sheet.pv).toBe(17)
  })
})

/** Segura as requisições que casam com o padrão e o método até `release()`. */
async function hold(page: Page, match: string, method: string) {
  let gate: Promise<void> = Promise.resolve()
  let release = () => {}
  let held = 0
  await page.route(match, async route => {
    if (route.request().method() !== method) return route.fallback()
    held++
    await gate
    await route.continue().catch(() => {})
  })
  return {
    close() { gate = new Promise<void>(resolve => { release = resolve }) },
    release: () => release(),
    held: () => held,
  }
}
const historyGet = (r: { url(): string; request(): { method(): string } }) => /\/actions$/.test(r.url()) && r.request().method() === 'GET'

test.describe('Desfazer última ação', () => {
  test('espera o histórico da revisão atual e nunca desfaz outra ação', async ({ page, api }) => {
    const ficha = await api.ready()
    const first = page.waitForResponse(historyGet)
    await openFicha(page, ficha.id)
    await first
    const slow = await hold(page, '**/api/characters/*/actions', 'GET')
    const dialogs = confirmDialog(page)
    const undo = page.getByRole('button', { name: 'Desfazer última ação' })
    await expect(undo).toBeEnabled()

    // O histórico da revisão nova demora: até chegar, não há como saber qual é a última ação.
    slow.close()
    await page.getByRole('button', { name: /Pontos de Esforço/ }).tap()
    await page.getByLabel('Quantidade').fill('2')
    await page.getByRole('button', { name: 'Confirmar', exact: true }).tap()
    await expect(totals(page, 'PE')).toHaveText('PE 6/8')
    await expect(saved(page)).toBeVisible()
    try {
      await expect.poll(() => slow.held()).toBe(1)
      await expect(undo).toBeDisabled()
      await expect(alerts(page)).toHaveCount(0)
    } finally { slow.release() }

    await expect(undo).toBeEnabled()
    await undo.tap()
    await expect(totals(page, 'PE')).toHaveText('PE 8/8')
    expect(dialogs).toEqual(['Desfazer “PE 8 → 6”?'])
    await expect(saved(page)).toBeVisible()

    // Depois de desfazer, a última linha é a reversão: não há mais nada para desfazer e nada é tocado.
    await expect(undo).toBeEnabled()
    await undo.tap()
    await expect(alerts(page)).toContainText('Nenhuma ação disponível para desfazer.')
    expect(dialogs).toHaveLength(1)
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['Desfeita · PE 8 → 6', 'PE 8 → 6', 'Criação concluída'])
    expect((await api.get(ficha.id)).sheet.pe).toBe(8)
  })

  test('toque duplo no desfazer grava uma única reversão', async ({ page, api }) => {
    const base = await api.ready()
    const ficha = await api.act(base, { pe: 5 }, 'PE 8 → 5')
    await openFicha(page, ficha.id)
    confirmDialog(page)
    const undo = page.getByRole('button', { name: 'Desfazer última ação' })
    await expect(undo).toBeEnabled()
    const posts: string[] = []
    page.on('request', r => { if (/\/undo$/.test(r.url())) posts.push(r.method()) })
    await undo.evaluate((button: HTMLButtonElement) => { button.click(); button.click() })
    await expect(totals(page, 'PE')).toHaveText('PE 8/8')
    await expect(saved(page)).toBeVisible()
    expect(posts).toEqual(['POST'])
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['Desfeita · PE 8 → 5', 'PE 8 → 5', 'Criação concluída'])
  })
})

test.describe('Salvamento de uma ação', () => {
  test('mantém o painel e o recibo e bloqueia a edição até a gravação terminar', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Testes').tap()
    const card = (nome: string) => page.locator('details').filter({ has: page.locator('summary', { hasText: nome }) })
    const atletismo = card('Atletismo'), reflexos = card('Reflexos')

    // Um painel de outra perícia fica aberto, com dados já preenchidos, enquanto Reflexos é confirmada.
    await atletismo.locator('summary').tap()
    await atletismo.getByRole('button', { name: 'Dados físicos' }).tap()
    await atletismo.getByLabel('Dado 1').fill('7')
    await reflexos.locator('summary').tap()
    await reflexos.getByRole('button', { name: 'Dados físicos' }).tap()
    for (const [i, v] of ['12', '5', '3', '6'].entries()) await reflexos.getByLabel('Dado ' + (i + 1)).fill(v)
    await expect(reflexos.getByRole('heading', { name: /^Resultado · 18/ })).toBeVisible()

    const writes: string[] = []
    page.on('request', r => { if (/\/api\/characters\//.test(r.url()) && r.method() !== 'GET') writes.push(r.method() + ' ' + r.url().split('/api')[1]) })
    const slow = await hold(page, '**/api/characters/*/actions', 'POST')
    slow.close()
    try {
      await reflexos.getByRole('button', { name: 'Confirmar', exact: true }).tap()
      await expect(statusBar(page)).toHaveText('Salvando…')
      await expect.poll(() => slow.held()).toBe(1)

      // Nada é desmontado: o recibo aparece e o outro painel conserva o que foi digitado.
      await expect(page.getByRole('status').filter({ hasText: 'Confirmado · Reflexos · 18 (12 + 6)' })).toBeVisible()
      await expect(atletismo.getByLabel('Dado 1')).toHaveValue('7')
      // Durante a gravação a edição fica bloqueada, inclusive nos painéis que continuam na tela.
      await expect(atletismo.getByLabel('Dado 1')).toBeDisabled()
      await expect(atletismo.getByRole('button', { name: 'Rolar', exact: true })).toBeDisabled()
      await expect(page.getByLabel('Buscar perícia')).toBeDisabled()
      await expect(statusBar(page)).toHaveText('Salvando…')
    } finally { slow.release() }

    await expect(saved(page)).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: 'Confirmado · Reflexos · 18 (12 + 6)' })).toBeVisible()
    await expect(atletismo.getByLabel('Dado 1')).toHaveValue('7')
    await expect(atletismo.getByLabel('Dado 1')).toBeEnabled()
    // Uma única gravação, sem edição comum no meio: a ficha guardada é a da ação.
    expect(writes).toEqual(['POST /characters/' + ficha.id + '/actions'])
    const gravada = await api.get(ficha.id)
    expect(gravada.revision).toBe(ficha.revision + 1)
    expect(gravada.sheet).toMatchObject({ pe: 8, pv: 17, overload: 0 })
    expect((await api.history(ficha.id)).map(e => e.action)).toEqual(['Reflexos · 18 (12 + 6)', 'Criação concluída'])
  })

  test('a aba de Resumo também fica bloqueada para edição enquanto a ação é gravada', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    const slow = await hold(page, '**/api/characters/*/actions', 'POST')
    slow.close()
    try {
      await page.getByRole('button', { name: /Pontos de Esforço/ }).tap()
      await page.getByLabel('Quantidade').fill('2')
      await page.getByRole('button', { name: 'Confirmar', exact: true }).tap()
      await expect.poll(() => slow.held()).toBe(1)
      await expect(totals(page, 'PE')).toHaveText('PE 6/8')
      await expect(page.getByRole('button', { name: /Pontos de Esforço/ })).toBeDisabled()
      await expect(page.getByRole('button', { name: /Pontos de Vida/ })).toBeDisabled()
      await page.locator('summary').filter({ hasText: 'Identidade e motivação' }).tap()
      await expect(page.getByLabel('Nome', { exact: true })).toBeDisabled()
    } finally { slow.release() }
    await expect(saved(page)).toBeVisible()
    await expect(page.getByLabel('Nome', { exact: true })).toBeEnabled()
    await expect(page.getByRole('button', { name: /Pontos de Esforço/ })).toBeEnabled()
    expect((await api.get(ficha.id)).sheet).toMatchObject({ pe: 6, name: 'Vento' })
  })
})

test.describe('Terreno desfavorável', () => {
  const combate = async (page: Page) => {
    await tab(page, 'Combate').tap()
    await page.locator('summary').filter({ hasText: 'Terreno desfavorável' }).tap()
  }
  const result = (page: Page, metros: number) => page.getByText(`Deslocamento no terreno: ${metros} m`, { exact: true })

  test('consulta a redução de 2 a 4 m e a Aclimatação sem gravar nada', async ({ page, api }) => {
    // Aclimatação exige Adaptação 1. Esta ficha troca Introspecção por Adaptação e fica sem cartas nem técnicas.
    const sheet = recruit()
    sheet.aspects = { ...sheet.aspects, introspeccao: 0, adaptacao: 2 }
    sheet.skills = [
      { id: 'luta', source: 'combat', grade: 2 },
      { id: 'reflexos', source: 'defense', grade: 2 },
      ...['atletismo', 'resistencia', 'pontaria', 'acrobacia', 'sobrevivencia'].map(id => ({ id, source: 'aspect', grade: 1 })),
      { id: 'artes', source: 'free', grade: 1 },
    ]
    sheet.abilities = ['bloqueio-firme', 'esquiva-instintiva', 'aclimatacao'].map(id => ({ id }))
    sheet.cards = []
    sheet.manifestations = []
    const ficha = await api.ready(sheet)
    await openFicha(page, ficha.id)
    const writes: string[] = []
    page.on('request', r => { if (r.method() !== 'GET' && r.url().includes('/api/')) writes.push(r.method() + ' ' + r.url()) })
    await combate(page)

    // Base de 6 m: a menor redução (2 m) é a que vale ao abrir.
    await expect(result(page, 4)).toBeVisible()
    await expect(page.getByText(/Fonte: livro, p\. 21/)).toBeVisible()
    await page.getByRole('button', { name: 'Aumentar redução do deslocamento' }).tap()
    await expect(result(page, 3)).toBeVisible()
    await page.getByRole('button', { name: 'Aumentar redução do deslocamento' }).tap()
    await expect(result(page, 2)).toBeVisible()
    // O limite do livro é 4 m.
    await expect(page.getByRole('button', { name: 'Aumentar redução do deslocamento' })).toBeDisabled()
    await page.getByRole('button', { name: 'Diminuir redução do deslocamento' }).tap()
    await expect(result(page, 3)).toBeVisible()

    // Aclimatação (p. 33) remove a desvantagem a partir da primeira rodada no terreno.
    await expect(page.getByText('Aclimatação · p. 33')).toBeVisible()
    await page.getByRole('button', { name: 'Aumentar rodadas no terreno' }).tap()
    await expect(result(page, 6)).toBeVisible()
    await page.getByRole('button', { name: 'Diminuir rodadas no terreno' }).tap()
    await expect(result(page, 3)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Diminuir rodadas no terreno' })).toBeDisabled()

    // A frase do livro está incompleta e a tela diz isso.
    await expect(page.getByText(/frase do livro está incompleta/)).toBeVisible()
    expect(writes).toEqual([])
    expect((await api.get(ficha.id)).revision).toBe(ficha.revision)
  })

  test('sem Aclimatação, as rodadas não mudam o resultado', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await combate(page)
    await expect(result(page, 4)).toBeVisible()
    await page.getByRole('button', { name: 'Aumentar rodadas no terreno' }).tap()
    await expect(page.getByLabel('Rodadas no terreno', { exact: true })).toHaveText('1')
    await expect(result(page, 4)).toBeVisible()
    await expect(page.getByText('Aclimatação · p. 33')).toHaveCount(0)
  })

  test('o mestre também consulta o terreno pelo link de leitura', async ({ page, browser, api }) => {
    const ficha = await api.ready()
    const { token } = await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})
    const guest = await guestContext(browser)
    const mestre = await guest.newPage()
    await mestre.goto('/#ler=' + token)
    await expect(mestre.getByText('Somente leitura')).toBeVisible()
    await combate(mestre)
    await expect(result(mestre, 4)).toBeVisible()
    await mestre.getByRole('button', { name: 'Aumentar redução do deslocamento' }).tap()
    await expect(result(mestre, 3)).toBeVisible()
    await guest.close()
  })
})

test.describe('Conjuração', () => {
  test('conjura a manifestação com uma carta e desconta o custo certo', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Essência').tap()
    await page.locator('summary').filter({ hasText: 'Vendaval · 3 PE' }).tap()
    await page.getByRole('button', { name: 'Conjurar', exact: true }).tap()
    await expect(page.getByRole('heading', { name: 'Conjurar Vendaval' })).toBeVisible()

    // Sem cartas: 3 PE. Com a carta Impulso (2 PE): 5 PE.
    await expect(page.getByText('Custo total 3 PE')).toBeVisible()
    await expect(page.getByText('PE 8 → 5 · Sobrecarga 0 → 0')).toBeVisible()
    await page.getByLabel('Impulso · 2 PE').check()
    await expect(page.getByText('Cartas +2 · Custo total 5 PE')).toBeVisible()
    await expect(page.getByText('PE 8 → 3 · Sobrecarga 0 → 0')).toBeVisible()
    await page.getByRole('button', { name: 'Confirmar conjuração' }).tap()

    await expect(totals(page, 'PE')).toHaveText('PE 3/8')
    await expect(saved(page)).toBeVisible()
    const gravada = await api.get(ficha.id)
    expect(gravada.sheet).toMatchObject({ pe: 3, overload: 0, pv: 17 })
    expect((await api.history(ficha.id))[0].action).toBe('Conjurar Vendaval · Sucesso · −5 PE')
  })

  test('uma conjuração interrompida paga metade, arredondada para cima', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Essência').tap()
    await page.locator('summary').filter({ hasText: 'Vendaval · 3 PE' }).tap()
    await page.getByRole('button', { name: 'Conjurar', exact: true }).tap()
    await page.getByLabel('Impulso · 2 PE').check()
    await page.getByLabel('Resolução da conjuração').selectOption('Interrupção')
    await expect(page.getByText('PE 8 → 5 · Sobrecarga 0 → 0')).toBeVisible()
    await page.getByRole('button', { name: 'Confirmar conjuração' }).tap()
    await expect(totals(page, 'PE')).toHaveText('PE 5/8')
    await expect(saved(page)).toBeVisible()
    expect((await api.get(ficha.id)).sheet.pe).toBe(5)
    expect((await api.history(ficha.id))[0].action).toBe('Conjurar Vendaval · Interrupção · −3 PE')
  })

  test('não deixa conjurar sem PE suficientes', async ({ page, api }) => {
    const base = await api.ready()
    const ficha = await api.act(base, { pe: 2 }, 'PE 8 → 2')
    await openFicha(page, ficha.id)
    await tab(page, 'Essência').tap()
    await page.locator('summary').filter({ hasText: 'Vendaval · 3 PE' }).tap()
    await page.getByRole('button', { name: 'Conjurar', exact: true }).tap()
    await expect(page.getByText('PE insuficientes para conjurar.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Confirmar conjuração' })).toBeDisabled()
  })
})

test.describe('Rolagens com dados físicos', () => {
  async function open(page: Page, nome: string) {
    await tab(page, 'Testes').tap()
    await page.getByLabel('Buscar perícia').fill(nome)
    await page.locator('summary').filter({ hasText: nome }).tap()
    await page.getByRole('button', { name: 'Dados físicos' }).tap()
  }
  const dice = (page: Page) => page.locator('.se-dice')
  const result = (page: Page) => page.getByRole('heading', { name: /^Resultado/ })

  test('grau 2 mantém o d20 e o maior dado: 12 + 6 = 18 e, trocando por 5, 17', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await open(page, 'Reflexos')
    await expect(page.getByText('Rolar d20 + d6 + d4 + d6 · Manter 2, incluindo o d20')).toBeVisible()

    // Dados: d20 = 12, atributo (d6) = 5, perícia d4 = 3 e d6 = 6.
    await page.getByLabel('Dado 1').fill('12')
    await page.getByLabel('Dado 2').fill('5')
    await page.getByLabel('Dado 3').fill('3')
    await page.getByLabel('Dado 4').fill('6')
    await expect(result(page)).toHaveText(/Resultado · 18/)
    await expect(page.getByText('Mantidos 2/2')).toBeVisible()
    await expect(dice(page).getByRole('button', { name: '12', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(dice(page).getByRole('button', { name: '6', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(dice(page).getByRole('button', { name: '5', exact: true })).toHaveAttribute('aria-pressed', 'false')

    // O d20 é obrigatório e não pode sair da seleção.
    await expect(dice(page).getByRole('button', { name: '12', exact: true })).toBeDisabled()

    // Um resultado fora do dado invalida a soma.
    await page.getByLabel('Dado 3').fill('0')
    await expect(result(page)).toHaveText(/Resultado · —/)
    await expect(page.getByRole('button', { name: 'Confirmar', exact: true })).toBeDisabled()
    await page.getByLabel('Dado 3').fill('3')
    await expect(result(page)).toHaveText(/Resultado · 18/)

    await dice(page).getByRole('button', { name: '5', exact: true }).tap()
    await expect(result(page)).toHaveText(/Resultado · 17/)
    await expect(dice(page).getByRole('button', { name: '5', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(dice(page).getByRole('button', { name: '6', exact: true })).toHaveAttribute('aria-pressed', 'false')

    await page.getByRole('button', { name: 'Confirmar', exact: true }).tap()
    await expect(page.getByRole('status').filter({ hasText: 'Confirmado · Reflexos · 17 (12 + 5)' }), 'recibo da rolagem').toBeVisible()
    await expect(saved(page)).toBeVisible()
    expect((await api.history(ficha.id))[0].action).toBe('Reflexos · 17 (12 + 5)')
    // O teste não gasta recursos.
    expect((await api.get(ficha.id)).sheet).toMatchObject({ pe: 8, overload: 0 })
  })

  test('grau 1 mantém o d20 e apenas um dado a mais', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await open(page, 'Atletismo')
    await expect(page.getByText('Rolar d20 + d4 + d4 + d4 · Manter 2, incluindo o d20')).toBeVisible()
    await page.getByLabel('Dado 1').fill('7')
    await page.getByLabel('Dado 2').fill('2')
    await page.getByLabel('Dado 3').fill('4')
    await page.getByLabel('Dado 4').fill('1')
    await expect(result(page)).toHaveText(/Resultado · 11/)
    await expect(page.getByText('Mantidos 2/2')).toBeVisible()
    await expect(dice(page).locator('button[aria-pressed="true"]')).toHaveCount(2)
  })

  test('rolagem digital soma o d20 ao maior dos demais dados', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Testes').tap()
    await page.getByLabel('Buscar perícia').fill('Reflexos')
    await page.locator('summary').filter({ hasText: 'Reflexos' }).tap()
    for (let i = 0; i < 5; i++) {
      await page.getByRole('button', { name: 'Rolar', exact: true }).tap()
      await expect(dice(page).getByRole('button')).toHaveCount(4)
      const values = (await dice(page).getByRole('button').allTextContents()).map(Number)
      const faces = [20, 6, 4, 6]
      values.forEach((v, k) => { expect(v).toBeGreaterThanOrEqual(1); expect(v).toBeLessThanOrEqual(faces[k]) })
      const expected = values[0] + Math.max(...values.slice(1))
      await expect(result(page)).toHaveText(new RegExp('Resultado · ' + expected + '(?!\\d)'))
    }
  })
})
