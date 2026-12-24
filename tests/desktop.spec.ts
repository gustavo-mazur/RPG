import { randomUUID } from 'node:crypto'
import type { Page } from '@playwright/test'
import { expect, guestContext, openFicha, saved, test, type Api } from './support/fixtures'
import { recruit, type SheetJson } from './support/sheets'

const tab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name, exact: true })
const current = (page: Page, name: string) => expect(tab(page, name)).toHaveAttribute('aria-current', 'page')
const value = (page: Page, id: 'pv' | 'pe' | 'overload' | 'defense') => page.locator(`.d-vital[data-recurso=${id}] .d-valor`)
const reads = (label: string, now: number, max?: number) => new RegExp(`^${label}\\s*${now}` + (max === undefined ? '$' : `\\s*/\\s*${max}$`))
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const mesa = (page: Page) => page.getByRole('complementary', { name: 'Mesa' })
const vida = (page: Page) => expect(value(page, 'pv'))
const skill = (page: Page, name: string) => page.locator('.d-pericias').getByRole('button', { name: new RegExp('^' + name) })
async function physical(page: Page, values: string[]) {
  await mesa(page).getByRole('button', { name: 'Dados físicos' }).click()
  for (const [i, v] of values.entries()) await mesa(page).getByLabel('Dado ' + (i + 1)).fill(v)
}
const result = (page: Page, total: number) => mesa(page).getByRole('heading', { name: new RegExp('^Resultado · ' + total + '(?!\\d)') })
const accept = (page: Page) => page.once('dialog', dialog => void dialog.accept())

/** Recruta com uma arma sem bônus de dano e outra corpo a corpo. */
function armed(): SheetJson {
  const gear = (id: string, extra: SheetJson) => ({ id, name: id, description: '', kind: 'weapon', prepared: true, equipped: true, quantity: 1, spaces: 1, ...extra })
  return {
    ...recruit(),
    items: [
      gear('Fuzil', { melee: false, skill: 'pontaria', attribute: 'destreza', damage: '2d10', critical: '19-20 x3', damageType: 'Balístico', range: 'Extremo' }),
      gear('Faca', { melee: true, skill: 'luta', attribute: 'forca', damage: '1d6', critical: '20 x2', damageType: 'Cortante', range: 'Toque' }),
    ],
  }
}

test.describe('Recursos na lateral', () => {
  test('dano pela lateral em qualquer seção, confirmado com Enter e fechado com Esc', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Combate').click()
    const open = page.getByRole('button', { name: 'Registrar dano' })
    await open.click()
    await expect(page.getByLabel('Dano', { exact: true })).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(page.getByRole('form', { name: 'Alterar PV' })).toHaveCount(0)
    await expect(open).toBeFocused()

    await open.click()
    await page.keyboard.type('4')
    await expect(page.getByText('PV 17 → 13')).toBeVisible()
    await page.keyboard.press('Enter')
    await vida(page).toHaveText(reads('PV', 13, 17))
    await expect(page.getByRole('form', { name: 'Alterar PV' })).toHaveCount(0)
    await current(page, 'Combate')
    await expect(saved(page)).toBeVisible()
    expect((await api.get(ficha.id)).sheet.pv).toBe(13)
    expect((await api.history(ficha.id))[0].action).toBe('PV 17 → 13')
    await expect(mesa(page)).toContainText('PV 17 → 13')
  })

  test('gasta e recupera PE e acumula Sobrecarga', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await press(page, 'Gastar PE')
    await page.keyboard.type('3')
    await page.keyboard.press('Enter')
    await expect(value(page, 'pe')).toHaveText(reads('PE', 5, 8))
    await expect(saved(page)).toBeVisible()
    await press(page, 'Recuperar PE')
    await page.keyboard.press('Enter')
    await expect(value(page, 'pe')).toHaveText(reads('PE', 6, 8))
    await expect(saved(page)).toBeVisible()
    await press(page, 'Acumular Sobrecarga')
    await press(page, 'Confirmar')
    await expect(value(page, 'overload')).toContainText('1')
    await expect(saved(page)).toBeVisible()
    expect((await api.get(ficha.id)).sheet).toMatchObject({ pe: 6, overload: 1 })
    // O valor explica o cálculo, como na barra do celular.
    await value(page, 'defense').click()
    await expect(page.getByRole('region', { name: 'Como foi calculado: Defesa' })).toContainText('Total13')
  })
})

test.describe('Mesa', () => {
  test('a rolagem continua ao trocar de seção e é confirmada depois', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Testes').click()
    await skill(page, 'Reflexos').click()
    await expect(mesa(page).getByRole('heading', { name: 'Reflexos', exact: true })).toBeFocused()
    await physical(page, ['12', '5', '3', '6'])
    await expect(result(page, 18)).toBeVisible()

    await tab(page, 'Resumo').click()
    await expect(result(page, 18)).toBeVisible()
    await tab(page, 'Mochila').click()
    await expect(mesa(page).getByLabel('Dado 4')).toHaveValue('6')
    // Outra rolagem não apaga a primeira: ela fica em espera.
    await tab(page, 'Testes').click()
    await skill(page, 'Atletismo').click()
    await mesa(page).getByRole('button', { name: 'Retomar Reflexos' }).click()
    await expect(result(page, 18)).toBeVisible()
    await press(page, 'Confirmar teste')
    await expect(mesa(page).getByRole('status').filter({ hasText: 'Confirmado · Reflexos · 18 (12 + 6)' })).toBeVisible()
    await expect(saved(page)).toBeVisible()
    expect((await api.history(ficha.id))[0].action).toBe('Reflexos · 18 (12 + 6)')

    await mesa(page).getByRole('button', { name: 'Fechar', exact: true }).click()
    await expect(mesa(page).getByRole('heading', { name: 'Reflexos', exact: true })).toHaveCount(0)
  })

  test('ataca pela linha da arma; sem bônus de dano não aparece zero', async ({ page, api }) => {
    const ficha = await api.ready(armed())
    await openFicha(page, ficha.id)
    await tab(page, 'Combate').click()
    await expect(page.getByText('Fuzil · 2d10', { exact: true })).toBeVisible()
    await expect(page.getByText('Faca · 1d6 +1', { exact: true })).toBeVisible()
    await press(page, 'Atacar com Fuzil')
    await physical(page, ['14', '5', '3', '2'])
    await mesa(page).getByLabel('Defesa do alvo').fill('15')
    await expect(mesa(page).getByRole('heading', { name: /^Resultado · \d+.*Acerto · dano 2d10$/ })).toBeVisible()
    await press(page, 'Confirmar ataque')
    await expect(saved(page)).toBeVisible()
    expect((await api.history(ficha.id))[0].action).toMatch(/^Pontaria · 19 /)
  })

  test('a defesa ativa abre a perícia já marcada', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Combate').click()
    await press(page, 'Rolar Reflexos')
    await expect(mesa(page).getByLabel('Defesa ativa')).toBeChecked()
  })

  test('conjura a partir de Combate', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Combate').click()
    await press(page, 'Conjurar Vendaval')
    await mesa(page).getByLabel('Impulso · 2 PE').check()
    await expect(mesa(page).getByText('PE 8 → 3 · Sobrecarga 0 → 0')).toBeVisible()
    await press(page, 'Confirmar conjuração')
    await expect(value(page, 'pe')).toHaveText(reads('PE', 3, 8))
    await expect(saved(page)).toBeVisible()
    expect((await api.history(ficha.id))[0].action).toBe('Conjurar Vendaval · Sucesso · −5 PE')
  })

  test('avança a rodada de qualquer seção e desfaz', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Testes').click()
    await press(page, 'Nova rodada')
    await expect(mesa(page).getByRole('heading', { name: 'Rodada 2' })).toBeVisible()
    await expect(saved(page)).toBeVisible()
    const undo = page.getByRole('button', { name: 'Desfazer última ação' })
    await expect(undo).toHaveCount(1)
    await expect(undo).toBeEnabled()
    accept(page)
    await undo.click()
    await expect(mesa(page).getByRole('heading', { name: 'Rodada 1' })).toBeVisible()
    await expect(saved(page)).toBeVisible()
    expect((await api.get(ficha.id)).sheet.round).toBe(1)
    expect((await api.history(ficha.id))[0].action).toBe('Desfeita · Avançar rodada')
  })

  test('Compartilhar e Histórico abrem na Mesa', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await press(page, 'Compartilhar')
    await mesa(page).getByRole('button', { name: 'Gerar link de leitura' }).click()
    await expect(mesa(page).getByLabel('Link de leitura')).toBeVisible()
    await press(page, 'Histórico')
    await expect(mesa(page).getByRole('region', { name: 'Histórico' })).toContainText('Criação concluída')
    await press(page, 'Fechar Histórico')
    await expect(mesa(page).getByRole('region', { name: 'Histórico' })).toHaveCount(0)
  })
})

test.describe('Fechar a Mesa em 1440 px', () => {
  const column = (page: Page) => page.locator('.d-mesa')
  const toggle = (page: Page) => page.getByRole('button', { name: 'Mesa · Rodada 1' })
  const closeMesa = (page: Page) => mesa(page).getByRole('button', { name: 'Fechar Mesa' }).click()
  const preference = (page: Page) => page.evaluate(() => localStorage.getItem('rpg:mesa'))
  /** Distância entre o fim do conteúdo e a borda da janela. */
  const spare = (page: Page) => page.evaluate(() => document.documentElement.clientWidth - document.querySelector('.d-meio')!.getBoundingClientRect().right)
  const scratch = (page: Page) => mesa(page).getByRole('textbox', { name: 'Anotar algo da sessão' })
  const save = (page: Page) => mesa(page).getByRole('button', { name: 'Salvar anotação' })
  const recent = (page: Page) => mesa(page).getByRole('region', { name: 'Anotações' }).getByRole('listitem')
  const notesOf = async (api: Api, id: string) =>
    (await api.call<{ body: string }[]>('GET', `/characters/${id}/notes`)).map(n => n.body)

  test('o conteúdo ocupa o espaço, o foco vai para a lateral e a escolha continua após recarregar', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await expect(toggle(page)).toHaveCount(0)
    expect(await spare(page)).toBeGreaterThan(300)
    await closeMesa(page)
    await expect(column(page)).toHaveCount(0)
    await expect(toggle(page)).toBeFocused()
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
    expect(await spare(page)).toBeLessThanOrEqual(1)
    expect(await preference(page)).toBe('fechada')

    await page.reload()
    await expect(saved(page)).toBeVisible()
    await expect(toggle(page)).toBeVisible()
    await expect(column(page)).toHaveCount(0)

    await toggle(page).click()
    await expect(mesa(page).getByRole('heading', { name: 'Rodada 1' })).toBeVisible()
    await expect(mesa(page).getByRole('button', { name: 'Fechar Mesa' })).toBeFocused()
    await expect(toggle(page)).toHaveCount(0)
    expect(await preference(page)).toBe('aberta')
    expect(await spare(page)).toBeGreaterThan(300)
  })

  test('fechada, uma rolagem abre a Mesa só enquanto preciso e não se perde', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await closeMesa(page)
    await tab(page, 'Testes').click()
    await skill(page, 'Reflexos').click()
    await expect(mesa(page).getByRole('heading', { name: 'Reflexos', exact: true })).toBeFocused()
    await physical(page, ['12', '5', '3', '6'])
    expect(await preference(page)).toBe('fechada')

    await mesa(page).getByRole('button', { name: 'Fechar', exact: true }).click()
    await expect(column(page)).toHaveCount(0)
    await expect(skill(page, 'Reflexos')).toBeFocused()
    await toggle(page).click()
    await mesa(page).getByRole('button', { name: 'Retomar Reflexos' }).click()
    await expect(result(page, 18)).toBeVisible()

    // Fechar a Mesa inteira com a rolagem aberta também a deixa em espera.
    await closeMesa(page)
    await expect(column(page)).toHaveCount(0)
    await expect(toggle(page)).toBeFocused()
    await toggle(page).click()
    await mesa(page).getByRole('button', { name: 'Retomar Reflexos' }).click()
    await expect(result(page, 18)).toBeVisible()
  })

  test('fechada, Compartilhar e Histórico abrem a coluna e ela some ao fechar', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await closeMesa(page)
    for (const name of ['Compartilhar', 'Histórico']) {
      await press(page, name)
      await expect(mesa(page).getByRole('region', { name })).toBeVisible()
      expect(await preference(page)).toBe('fechada')
      await press(page, 'Fechar ' + name)
      await expect(column(page)).toHaveCount(0)
    }
    await press(page, 'Histórico')
    await closeMesa(page)
    await expect(column(page)).toHaveCount(0)
    expect(await preference(page)).toBe('fechada')
  })

  test('anota pela Mesa; a nota aparece nas 3 recentes e na aba sem recarregar', async ({ page, api }) => {
    const ficha = await api.ready()
    for (const body of ['Primeira.', 'Segunda.', 'Terceira.'])
      await api.call('POST', `/characters/${ficha.id}/notes`, { id: randomUUID(), title: '', body })
    await openFicha(page, ficha.id)
    await expect(recent(page)).toHaveCount(3)
    await expect(save(page)).toBeDisabled()
    await tab(page, 'Anotações').click()
    await expect(page.getByRole('article')).toHaveCount(3)

    await scratch(page).fill('Quarta, na hora.')
    await save(page).click()
    await expect(scratch(page)).toHaveValue('')
    await expect(recent(page)).toHaveCount(3)
    await expect(recent(page).first()).toContainText('Quarta, na hora.')
    await expect(recent(page).filter({ hasText: 'Primeira.' })).toHaveCount(0)
    await expect(page.getByRole('article')).toHaveCount(4)
    await expect(page.getByRole('textbox', { name: 'Texto', exact: true }).first()).toHaveValue('Quarta, na hora.')
    expect(await notesOf(api, ficha.id)).toHaveLength(4)

    await tab(page, 'Resumo').click()
    await mesa(page).getByRole('button', { name: 'Ver todas' }).click()
    await current(page, 'Anotações')
  })

  test('o texto não salvo continua depois de fechar, e repetir um envio sem resposta não duplica', async ({ page, api, guard }) => {
    guard.allow(/net::ERR_FAILED/)
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await scratch(page).fill('Ainda não salvei.')
    await closeMesa(page)
    await toggle(page).click()
    await expect(scratch(page)).toHaveValue('Ainda não salvei.')

    // O servidor grava, mas a resposta se perde.
    await page.route('**/api/characters/*/notes', async route => {
      if (route.request().method() !== 'POST') return route.fallback()
      await route.fetch()
      await route.abort()
    })
    await save(page).click()
    await expect(mesa(page).getByRole('alert')).toBeVisible()
    await expect(scratch(page)).toHaveValue('Ainda não salvei.')
    await page.unroute('**/api/characters/*/notes')
    await closeMesa(page)
    await toggle(page).click()
    await scratch(page).fill('Ainda não salvei. Agora sim.')
    await save(page).click()
    await expect(scratch(page)).toHaveValue('')
    await expect(recent(page)).toHaveCount(1)
    expect(await notesOf(api, ficha.id)).toEqual(['Ainda não salvei. Agora sim.'])
  })

  test('no link de leitura a Mesa fecha e não há anotações', async ({ browser, api, guard }) => {
    const ficha = await api.ready()
    await api.call('POST', `/characters/${ficha.id}/notes`, { id: randomUUID(), title: 'xiquexique', body: 'xiquexique' })
    const { token } = await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})
    const guest = await guestContext(browser)
    const reader = await guest.newPage()
    guard.attach(reader)
    const asked: string[] = []
    reader.on('request', request => { asked.push(request.url()) })
    await reader.setViewportSize({ width: 1440, height: 900 })
    await reader.goto('/#ler=' + token)
    await expect(mesa(reader).getByRole('heading', { name: 'Rodada 1' })).toBeVisible()
    await expect(mesa(reader).getByRole('region', { name: 'Anotações' })).toHaveCount(0)
    await expect(reader.getByText('xiquexique')).toHaveCount(0)
    await closeMesa(reader)
    await expect(column(reader)).toHaveCount(0)
    await expect(toggle(reader)).toBeFocused()
    await toggle(reader).click()
    await expect(column(reader)).toBeVisible()
    expect(asked.filter(url => url.includes('/notes'))).toEqual([])
    await guest.close()
  })

  test('fechada, a criação mantém os valores, e em 1024 px a Mesa abre por cima e fecha com Esc', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await closeMesa(page)
    const draft = await api.draft(recruit('Esboço'))
    await openFicha(page, draft.id)
    await expect(page.getByRole('complementary', { name: 'Valores da ficha' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Fechar Mesa' })).toHaveCount(0)

    await openFicha(page, ficha.id)
    await page.setViewportSize({ width: 1024, height: 768 })
    const over = page.getByRole('dialog', { name: 'Mesa' })
    await expect(over).toHaveCount(0)
    await toggle(page).click()
    await expect(over).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(over).toHaveCount(0)
    await expect(toggle(page)).toBeFocused()
    expect(await preference(page)).toBe('fechada')
  })
})

test.describe('Edição por painel', () => {
  test('com Atributos em edição o resto fica desabilitado e explicado; cancela e salva', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await tab(page, 'Testes').click()
    await skill(page, 'Reflexos').click()
    await physical(page, ['12', '5', '3', '6'])
    await tab(page, 'Resumo').click()

    await press(page, 'Editar Atributos')
    const editing = page.getByRole('group', { name: 'Editando Atributos' })
    await press(page, 'Diminuir Vigor')
    await press(page, 'Aumentar Força')
    await vida(page).toHaveText(reads('PV', 13, 13))
    await expect(page.getByText('Prévia da edição, não salva.')).toBeVisible()
    for (const name of ['Registrar dano', 'Gastar PE', 'Acumular Sobrecarga', 'Nova rodada', 'Desfazer última ação', 'Editar Aspectos'])
      await expect(page.getByRole('button', { name, exact: true }), name).toBeDisabled()
    await expect(mesa(page)).toContainText('Salve ou cancele a edição de Atributos para continuar.')
    await expect(mesa(page).getByRole('button', { name: 'Confirmar teste' })).toBeDisabled()
    await editing.getByRole('button', { name: 'Cancelar' }).click()
    // Cancela o painel, não a rolagem.
    await vida(page).toHaveText(reads('PV', 17, 17))
    await expect(result(page, 18)).toBeVisible()
    expect((await api.get(ficha.id)).revision).toBe(ficha.revision)

    await press(page, 'Editar Atributos')
    await press(page, 'Diminuir Vigor')
    await press(page, 'Aumentar Força')
    page.once('dialog', dialog => void dialog.dismiss())
    await tab(page, 'Testes').click()
    await expect(editing).toBeVisible()
    await press(page, 'Salvar')
    await expect(editing).toHaveCount(0)
    await vida(page).toHaveText(reads('PV', 13, 13))
    await expect(saved(page)).toBeVisible()
    expect((await api.history(ficha.id))[0].action).toBe('Atributos editados')
  })

  test('"Corrigir em Perícias" abre o painel certo', async ({ page, api }) => {
    const ficha = await api.ready()
    await openFicha(page, ficha.id)
    await press(page, 'Editar Atributos')
    await press(page, 'Diminuir Destreza')
    await press(page, 'Aumentar Cognição')
    await press(page, 'Salvar')
    await expect(saved(page)).toBeVisible()
    await press(page, 'Corrigir em Perícias')
    await current(page, 'Testes')
    await page.getByLabel('Escolher · Escolhas livres').selectOption('tatica')
    await press(page, 'Salvar')
    await expect(page.getByRole('region', { name: 'Pendências da ficha' })).toHaveCount(0)
    await expect(saved(page)).toBeVisible()
  })
})

test('atalhos trocam de seção e buscam, mas não ao digitar, com modificador ou desativados', async ({ page, api }) => {
  const ficha = await api.ready()
  await openFicha(page, ficha.id)
  await page.keyboard.press('3')
  await current(page, 'Combate')
  await page.keyboard.press('/')
  await current(page, 'Testes')
  const search = page.getByLabel('Buscar perícia')
  await expect(search).toBeFocused()
  await page.keyboard.type('2/')
  await expect(search).toHaveValue('2/')
  await current(page, 'Testes')
  await search.blur()
  await page.keyboard.press('Control+4')
  await page.keyboard.press('Alt+4')
  await current(page, 'Testes')
  await page.keyboard.press('7')
  await current(page, 'Anotações')
  await page.keyboard.press('6')
  await current(page, 'Perfil')
  await page.keyboard.press('5')
  await current(page, 'Mochila')

  await page.getByRole('checkbox', { name: /^Atalhos de teclado/ }).uncheck()
  await page.keyboard.press('1')
  await current(page, 'Mochila')
  await page.reload()
  await expect(saved(page)).toBeVisible()
  await expect(page.getByRole('checkbox', { name: /^Atalhos de teclado/ })).not.toBeChecked()
  await page.keyboard.press('2')
  await current(page, 'Resumo')
  await page.getByRole('checkbox', { name: /^Atalhos de teclado/ }).check()
  await page.locator('body').click({ position: { x: 600, y: 300 } })
  await page.keyboard.press('2')
  await current(page, 'Testes')
})

test('criação completa no computador, com o que falta em cada etapa', async ({ page, api }) => {
  await page.goto('/')
  await press(page, 'Criar personagem')
  const title = (name: string) => expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible()
  const next = (name: string) => press(page, 'Continuar para ' + name)
  const step = (name: string) => page.getByRole('navigation', { name: 'Etapas de criação' }).getByRole('button', { name: new RegExp('^\\d ' + name) })
  const raise = async (name: string, times: number) => { for (let i = 0; i < times; i++) await press(page, 'Aumentar ' + name) }
  const total = (id: string) => page.locator(`.d-conta [data-valor=${id}] dt`)
  await title('Perfil')
  await expect(saved(page)).toBeVisible()
  const id = new URL(page.url()).hash.replace('#ficha=', '')
  await expect(step('Perfil')).toContainText('falta')
  await page.getByLabel('Nome', { exact: true }).fill('Aurora')
  await page.getByLabel('Jogador').fill('Marina')
  await expect(step('Perfil')).toContainText('completa')
  await next('Atributos e aspectos')

  await title('Atributos e aspectos')
  await expect(page.getByRole('region', { name: 'Valores da ficha' })).toContainText('Distribua exatamente 4 pontos de atributo.')
  await raise('Força', 1)
  await raise('Destreza', 1)
  await raise('Vigor', 2)
  await page.getByLabel('Atributo de Sobrecarga').selectOption({ label: 'Vigor' })
  for (const [aspect, points] of [['Combate', 2], ['Defesa', 2], ['Adaptação', 1]] as const) {
    await page.locator('.se-wheel').getByRole('button', { name: new RegExp('^' + aspect + ' \\d') }).click()
    await raise(aspect, points)
  }
  await expect(total('pv')).toHaveText('PV 17')
  await expect(total('pe')).toHaveText('PE 6')
  await expect(total('defense')).toHaveText('Defesa 12')
  await expect(step('Atributos e aspectos')).toContainText('completa')
  await next('Perícias')

  await page.getByLabel('Escolher · Combate obrigatório').selectOption({ label: 'Luta' })
  await page.getByLabel('Escolher · Defesa obrigatória').selectOption({ label: 'Reflexos' })
  for (const name of ['Atletismo', 'Resistência', 'Pontaria', 'Medicina', 'Percepção'])
    await page.getByLabel('Escolher · Vagas de aspecto').selectOption({ label: name })
  await page.getByLabel('Escolher · Escolhas livres').selectOption({ label: 'Artes' })
  await page.getByLabel('Grau 2 em Luta').check()
  await page.getByLabel('Grau 2 em Reflexos').check()
  await next('Habilidades')
  for (const name of ['Bloqueio Firme', 'Esquiva Instintiva', 'Limite Expandido']) {
    const card = page.locator('details').filter({ has: page.locator('summary').filter({ hasText: new RegExp('^' + name) }) })
    await card.locator('summary').click()
    await card.getByRole('button', { name: 'Aprender' }).click()
  }
  await next('Essência e cartas')
  await page.getByLabel('Elemento ou conceito').fill('Ar')
  await page.getByLabel('Forma primária').fill('Onda')
  await page.getByLabel('Efeito primário').fill('Dano')
  await next('Equipamentos')
  await title('Equipamentos')
  await page.getByRole('checkbox', { name: 'Armas de fogo' }).check()
  await page.getByRole('checkbox', { name: 'Armas brancas e de arremesso' }).check()
  await next('Revisão')
  await expect(page.getByText('Ao entrar em jogo, você começa com 17 PV, 6 PE e zero de Sobrecarga.')).toBeVisible()
  await press(page, 'Concluir criação')
  await current(page, 'Resumo')
  await vida(page).toHaveText(reads('PV', 17, 17))
  await expect(saved(page)).toBeVisible()
  expect((await api.get(id)).active).toBe(true)
})

test('lista em cartões com máximos, roda e rascunhos separados', async ({ page, api }) => {
  await api.ready(recruit('Cartão'))
  await api.draft({ ...recruit('Esboço') })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
  const card = page.getByRole('button', { name: /^Cartão/ }).first()
  await expect(card).toContainText('PV 17 / 17 · PE 8 / 8 · Sobrecarga 0 / 3')
  await expect(card.locator('svg circle.se-wheel-rim')).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Rascunhos' })).toBeVisible()
  await expect(page.getByText(/\d+ em jogo · \d+ rascunhos?/)).toBeVisible()
  await card.click()
  await expect(saved(page)).toBeVisible()
  await current(page, 'Resumo')
})

test('a leitura compartilhada não tem controles de alteração nem histórico', async ({ browser, api }) => {
  const ficha = await api.ready(armed())
  const { token } = await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})
  const guest = await guestContext(browser)
  const page = await guest.newPage()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#ler=' + token)
  await expect(page.getByText('Somente leitura')).toBeVisible()
  await expect(mesa(page).getByRole('heading', { name: 'Rodada 1' })).toBeVisible()
  const forbidden = /^(Editar|Registrar|Gastar|Recuperar|Reduzir|Acumular|Nova |Desfazer|Atacar|Conjurar|Rolar|Condição|Usar habilidade|Compartilhar|Histórico)/
  for (const name of ['Resumo', 'Testes', 'Combate', 'Essência', 'Mochila', 'Perfil']) {
    await tab(page, name).click()
    await expect(page.getByRole('button', { name: forbidden }), name).toHaveCount(0)
  }
  await expect(page.getByRole('region', { name: 'Últimas ações' })).toHaveCount(0)
  await guest.close()
})

test('em 1024 px a Mesa abre por cima, fecha com Esc e devolve o foco', async ({ page, api }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  const ficha = await api.ready()
  await openFicha(page, ficha.id)
  const over = page.getByRole('dialog', { name: 'Mesa' })
  await expect(over).toHaveCount(0)
  await tab(page, 'Testes').click()
  await skill(page, 'Reflexos').click()
  await expect(over).toBeVisible()
  await expect(over.getByRole('heading', { name: 'Reflexos', exact: true })).toBeFocused()
  // Com a Mesa por cima os atalhos ficam desligados.
  await page.keyboard.press('1')
  await current(page, 'Testes')
  await page.keyboard.press('Escape')
  await expect(over).toHaveCount(0)
  await expect(skill(page, 'Reflexos')).toBeFocused()
  const toggle = page.getByRole('button', { name: 'Mesa · Rodada 1' })
  await toggle.click()
  await expect(over.getByRole('button', { name: 'Nova rodada' })).toBeVisible()
  await over.getByRole('button', { name: 'Fechar Mesa' }).click()
  await expect(over).toHaveCount(0)
  await expect(toggle).toBeFocused()
})

test('redimensionar não perde o rascunho do painel nem a rolagem', async ({ page, api }) => {
  const ficha = await api.ready()
  await openFicha(page, ficha.id)
  await tab(page, 'Testes').click()
  await skill(page, 'Reflexos').click()
  await physical(page, ['12', '5', '3', '6'])

  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.se-totals')).toBeVisible()
  await expect(page.locator('.d-ficha')).toHaveCount(0)
  await expect(page.getByLabel('Dado 4')).toHaveValue('6')
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(result(page, 18)).toBeVisible()

  await tab(page, 'Resumo').click()
  await press(page, 'Editar Atributos')
  await press(page, 'Diminuir Vigor')
  for (const width of [390, 1100, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(page.getByRole('group', { name: 'Editando Atributos' }).getByText('Restam 1')).toBeVisible()
  }
  expect((await api.get(ficha.id)).revision).toBe(ficha.revision)
})

/** Nada passa da largura da janela, nem dentro da lateral e da Mesa. */
async function overflow(page: Page, width: number) {
  await page.waitForFunction(() => [...document.images].every(img => img.complete))
  return page.evaluate(w => {
    const wide = [...document.querySelectorAll('body *')].filter(element => {
      const box = element.getBoundingClientRect()
      return box.width > 0 && !element.closest('.d-sr') && (box.right > w + 1 || box.left < -1)
    })
    const inner = [...document.querySelectorAll('.d-lado, .d-mesa, .d-meio, .d-meio .miolo')].filter(x => x.scrollWidth > x.clientWidth + 1)
    const bad = document.documentElement.scrollWidth > w || wide.length || inner.length
    return bad ? [...wide, ...inner].slice(0, 5).map(x => `${x.tagName}.${String(x.getAttribute('class'))} ${x.scrollWidth}/${x.clientWidth}`) : null
  }, width)
}

for (const width of [1024, 1280, 1440, 1920]) {
  test(`sem rolagem horizontal em ${width}px`, async ({ page, api }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 800 })
    const openDetails = () => page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true }))
    const check = async (label: string) => expect.soft(await overflow(page, width), label).toBeNull()
    const long = 'Personagem de Nome Bem Comprido e Cartas de Sobra'
    const sheet = { ...armed(), name: long, squad: 'Esquadrão Contraordem Subterrânea', motivation: 'Proteger a esquadra inteira. '.repeat(8) }
    const ficha = await api.ready(sheet)
    await api.call('POST', `/characters/${ficha.id}/notes`, { id: randomUUID(), title: long, body: 'Palavra'.repeat(80) })
    await openFicha(page, ficha.id)
    for (const name of ['Resumo', 'Testes', 'Combate', 'Essência', 'Mochila', 'Perfil', 'Anotações']) {
      await tab(page, name).click()
      await openDetails()
      await check(name)
    }
    for (const [aba, name] of [['Resumo', 'Atributos'], ['Resumo', 'Aspectos'], ['Resumo', 'Habilidades'], ['Testes', 'Perícias']]) {
      await tab(page, aba).click()
      await press(page, 'Editar ' + name)
      await check('editando ' + name)
      await press(page, 'Cancelar')
    }
    await tab(page, 'Combate').click()
    await press(page, 'Atacar com Fuzil')
    await mesa(page).or(page.getByRole('dialog', { name: 'Mesa' })).getByRole('button', { name: 'Dados físicos' }).click()
    await check('ataque na Mesa')

    const draft = await api.draft(sheet)
    await openFicha(page, draft.id)
    for (let i = 1; i <= 7; i++) {
      await page.getByRole('navigation', { name: 'Etapas de criação' }).getByRole('button', { name: new RegExp('^' + i + ' ') }).click()
      await openDetails()
      await check('etapa ' + i)
    }
    await page.goto('/')
    await expect(page.getByRole('button', { name: new RegExp('^' + long) }).first()).toBeVisible()
    await check('lista')
  })
}

test('PV e PE da lateral acompanham o saldo e o coração parte com 0 PV', async ({ page, api }) => {
  let ficha = await api.ready()
  await openFicha(page, ficha.id)
  const art = (id: 'pv' | 'pe') => page.locator(`.d-vital[data-recurso=${id}] > svg`)
  const full = await art('pv').innerHTML()
  ficha = await api.act(ficha, { pv: 8 }, 'Metade')
  await page.reload()
  await vida(page).toHaveText(reads('PV', 8, 17))
  expect(await art('pv').innerHTML()).not.toBe(full)
  await expect(art('pe').locator('path[fill="currentColor"]')).toHaveCount(1)
  await api.act(ficha, { pv: 0, pe: 0 }, 'Queda')
  await page.reload()
  await vida(page).toHaveText(reads('PV', 0, 17))
  await expect(art('pv').locator('path[d="M10 5L8 10H12L10 17"]')).toHaveCount(1)
  // Vazio, o preenchimento vira um ponto, sem área.
  await expect(art('pe').locator('path[fill="currentColor"]')).toHaveAttribute('d', /^M([\d.]+ [\d.]+)(L\1)+Z$/)
})
