import type { Page } from '@playwright/test'
import { expect, openFicha, saved, test, totals } from './support/fixtures'
import { recruit, type SheetJson } from './support/sheets'

// Regras de 23/12/2026 (Q63–Q73): docs/ficha-digital/mudancas-habilidades.md.

const tab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name, exact: true })
const card = (page: Page, title: string) =>
  page.locator('details').filter({ has: page.locator('> summary').filter({ hasText: title }) })
const check = (page: Page, name: string) => page.getByRole('checkbox', { name })

const weapon = (id: string, extra: SheetJson) => ({
  id, name: id, description: '', kind: 'weapon', prepared: true, equipped: true, quantity: 1, spaces: 1, damage: '1d6', ...extra,
})
const arsenal = [
  weapon('Faca', { melee: true, skill: 'luta', attribute: 'forca', proficiency: 'brancas' }),
  weapon('Fuzil', { melee: false, skill: 'pontaria', attribute: 'destreza', proficiency: 'fogo' }),
  weapon('Arco', { melee: false, skill: 'pontaria', attribute: 'destreza', proficiency: 'disparo' }),
  weapon('Dardo', { melee: false, skill: 'pontaria', attribute: 'destreza', proficiency: 'brancas' }),
  weapon('Besta', { melee: false, skill: 'pontaria', attribute: 'destreza' }),
]
const armed = (abilities: string[]): SheetJson =>
  ({ ...recruit(), abilities: abilities.map(id => ({ id })), items: arsenal })

/** Abre um ataque na aba Combate e devolve o cartão dele. */
async function attack(page: Page, name: string) {
  const details = card(page, name)
  await details.locator('> summary').tap()
  return details
}

test('Artes Marciais: dois golpes retiram o menor dado, sem gastar PE', async ({ page, api }) => {
  const ficha = await api.ready(armed(['atualidade-marcial', 'guardiao', 'versatilidade']))
  await openFicha(page, ficha.id)
  await tab(page, 'Combate').tap()
  const unarmed = await attack(page, 'Ataque desarmado')
  await expect(unarmed.getByText('Dano a definir com o mestre · Força +1')).toBeVisible()
  await expect(unarmed.getByText(/^Rolar d20 \+ d4 \+ d6 /)).toBeVisible()
  await expect(unarmed.getByText('Se acertar, role o dano duas vezes')).toHaveCount(0)
  await unarmed.getByRole('checkbox', { name: 'Dois golpes · Artes Marciais' }).check()
  await expect(unarmed.getByText(/^Rolar d20 \+ d6 /)).toBeVisible()
  await expect(unarmed.getByText('Se acertar, role o dano duas vezes')).toBeVisible()
  await unarmed.getByRole('button', { name: 'Rolar', exact: true }).tap()
  await expect(unarmed.getByText('PE 8 → 8')).toBeVisible()
  const fuzil = await attack(page, 'Fuzil')
  await expect(fuzil.getByRole('checkbox', { name: 'Dois golpes · Artes Marciais' })).toHaveCount(0)
})

test('Acuidade: um dado de perícia rerrolado por ataque, só no corpo a corpo', async ({ page, api }) => {
  const ficha = await api.ready(armed(['atualidade-com-armas-brancas', 'guardiao', 'versatilidade']))
  await openFicha(page, ficha.id)
  await tab(page, 'Combate').tap()
  const faca = await attack(page, 'Faca')
  const reroll = faca.getByRole('button', { name: 'Rerrolar', exact: true })
  await expect(reroll).toHaveCount(0)
  await faca.getByRole('button', { name: 'Rolar', exact: true }).tap()
  await expect(reroll).toHaveCount(2)
  await reroll.first().tap()
  await expect(reroll).toHaveCount(0)
  await faca.getByRole('button', { name: 'Rolar', exact: true }).tap()
  await expect(reroll).toHaveCount(2)

  const fuzil = await attack(page, 'Fuzil')
  await fuzil.getByRole('button', { name: 'Rolar', exact: true }).tap()
  await expect(fuzil.getByRole('button', { name: 'Rerrolar', exact: true })).toHaveCount(0)
})

test('Precisão Aumentada: armas de fogo e de disparo sobem o menor dado', async ({ page, api }) => {
  const ficha = await api.ready(armed(['atualidade-com-armas-de-fogo', 'guardiao', 'versatilidade']))
  await openFicha(page, ficha.id)
  await tab(page, 'Combate').tap()
  const precision = 'Precisão Aumentada'
  for (const name of ['Faca', 'Dardo', 'Besta']) {
    const x = await attack(page, name)
    await expect(x.getByRole('button', { name: 'Rolar', exact: true })).toBeVisible()
    await expect(x.getByRole('checkbox', { name: precision })).toHaveCount(0)
  }
  await expect(card(page, 'Besta').getByText('Defina a categoria na mochila para usar Precisão Aumentada')).toBeVisible()
  await expect(card(page, 'Dardo').getByText(/Defina a categoria/)).toHaveCount(0)
  await expect((await attack(page, 'Arco')).getByRole('checkbox', { name: precision })).toBeVisible()

  const fuzil = await attack(page, 'Fuzil')
  await expect(fuzil.getByText(/^Rolar d20 \+ d6 \+ d4 \+ d4 /)).toBeVisible()
  await expect(fuzil.getByText('Gasta a ação de movimento')).toHaveCount(0)
  await fuzil.getByRole('checkbox', { name: precision }).check()
  await expect(fuzil.getByText(/^Rolar d20 \+ d6 \+ d6 \+ d4 /)).toBeVisible()
  await expect(fuzil.getByText('Gasta a ação de movimento')).toBeVisible()
})

test('Ataque Poderoso: em ataque desarmado e com arma, e não em Conjurar', async ({ page, api }) => {
  const ficha = await api.ready(armed(['golpe-poderoso', 'guardiao', 'versatilidade']))
  await openFicha(page, ficha.id)
  await tab(page, 'Combate').tap()
  for (const name of ['Ataque desarmado', 'Faca', 'Fuzil'])
    await expect((await attack(page, name)).getByLabel('Ataque Poderoso')).toBeVisible()
  await tab(page, 'Essência').tap()
  await card(page, 'Vendaval').locator('> summary').tap()
  await page.getByRole('button', { name: 'Conjurar', exact: true }).tap()
  await expect(page.getByRole('button', { name: 'Confirmar conjuração' })).toBeVisible()
  await expect(page.getByLabel('Ataque Poderoso')).toHaveCount(0)
})

test('Esquiva Instintiva: paga 1 PE para manter um dado a mais', async ({ page, api }) => {
  const ficha = await api.ready()
  await openFicha(page, ficha.id)
  await tab(page, 'Testes').tap()
  const reflexos = card(page, 'Reflexos')
  await reflexos.locator('> summary').tap()
  const use = reflexos.getByRole('checkbox', { name: 'Usar Esquiva Instintiva · reação + 1 PE' })
  await expect(use).toHaveCount(0)
  await reflexos.getByRole('checkbox', { name: 'Defesa ativa' }).check()
  await expect(reflexos.getByText(/· Manter 2, incluindo/)).toBeVisible()
  await use.check()
  await expect(reflexos.getByText(/· Manter 3, incluindo/)).toBeVisible()
  await reflexos.getByRole('button', { name: 'Rolar', exact: true }).tap()
  await expect(reflexos.getByText('PE 8 → 7')).toBeVisible()
  await reflexos.getByRole('button', { name: 'Confirmar', exact: true }).tap()
  await expect(totals(page, 'PE')).toHaveText('PE 7/8')
  await expect(saved(page)).toBeVisible()
  expect((await api.get(ficha.id)).sheet.pe).toBe(7)
  // O uso vale para um ataque: a próxima rolagem volta sem pagar.
  await reflexos.getByRole('checkbox', { name: 'Defesa ativa' }).check()
  await expect(use).not.toBeChecked()
})

test('Defesa: mostra o valor comum e o valor com a habilidade', async ({ page, api }) => {
  const ficha = await api.ready()
  await openFicha(page, ficha.id)
  await tab(page, 'Combate').tap()
  const stats = page.locator('.se-stats > div')
  await expect(stats.filter({ hasText: 'Esquiva' })).toContainText('+3')
  await expect(stats.filter({ hasText: 'Esquiva' })).toContainText('com Esquiva Instintiva +5')
  await expect(stats.filter({ hasText: 'Bloqueio' })).toContainText('com Bloqueio Firme')
})

test('Proficiências: exatamente 2 na criação, e a terceira só em jogo', async ({ page, api }) => {
  const draft = await api.draft({ ...recruit(), trained: [], proficiencies: ['Lança antiga'] })
  await openFicha(page, draft.id)
  await page.getByRole('button', { name: 'Equipamentos' }).tap()
  await check(page, 'Armas de fogo').check()
  await check(page, 'Armas de disparo').check()
  await expect(check(page, 'Proteção 1')).toBeDisabled()
  await expect(check(page, 'Itens de Essência')).toBeDisabled()
  await expect(check(page, 'Armas de fogo')).toBeEnabled()
  await expect(page.getByRole('heading', { name: 'Outras' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Proficiência 1' })).toHaveValue('Lança antiga')

  const ficha = await api.ready()
  await openFicha(page, ficha.id)
  await tab(page, 'Mochila').tap()
  await check(page, 'Proteção 1').check()
  await expect(check(page, 'Proteção 2')).toBeEnabled()
  await expect(saved(page)).toBeVisible()
  await expect.poll(async () => (await api.get(ficha.id)).sheet.trained).toEqual(['brancas', 'fogo', 'protecao-1'])
  await expect(page.getByRole('region', { name: 'Pendências da ficha' })).toHaveCount(0)
})

test('Mochila: a categoria de proficiência segue o tipo do item e avisa quando falta', async ({ page, api }) => {
  const ficha = await api.ready({ ...recruit(), items: [weapon('Fuzil', {})] })
  await openFicha(page, ficha.id)
  await tab(page, 'Mochila').tap()
  await card(page, 'Fuzil').locator('> summary').tap()
  const category = page.getByLabel('Categoria de proficiência')
  await expect(category.locator('option')).toHaveText(['Sem categoria', 'Armas brancas e de arremesso',
    'Armas de disparo', 'Armas de fogo', 'Itens cibernéticos', 'Itens de Essência'])
  await category.selectOption('disparo')
  await expect(card(page, 'Fuzil').getByText(/Sem proficiência em Armas de disparo/)).toBeVisible()
  await category.selectOption('fogo')
  await expect(card(page, 'Fuzil').getByText(/Sem proficiência/)).toHaveCount(0)
  await page.getByRole('combobox', { name: /^Tipo/ }).selectOption('armor')
  await expect(category.locator('option')).toHaveText(['Sem categoria', 'Proteção 1', 'Proteção 2'])
  await expect(category).toHaveValue('')
  await page.getByRole('combobox', { name: /^Tipo/ }).selectOption('shield')
  await expect(category.locator('option')).toHaveText(['Sem categoria', 'Proteção 1'])
})

test('Efeitos: com 5 conhecidos, o sexto fica desabilitado', async ({ page, api }) => {
  const sheet = recruit()
  sheet.essence.effects = ['dano', 'recuperacao', 'protecao', 'condicao', 'movimentacao']
  const ficha = await api.ready(sheet)
  await openFicha(page, ficha.id)
  await tab(page, 'Essência').tap()
  await page.locator('summary').filter({ hasText: 'Efeitos conhecidos · 5 / 5' }).tap()
  await expect(check(page, 'Construção')).toBeDisabled()
  await check(page, 'Proteção').uncheck()
  await expect(check(page, 'Construção')).toBeEnabled()
})

test('Pendências levam à Mochila e à Essência', async ({ page, api }) => {
  const base = await api.ready()
  const ficha = await api.act(base, {
    trained: ['fogo'],
    essence: { ...base.sheet.essence, effects: ['dano', 'recuperacao', 'protecao', 'condicao', 'movimentacao', 'construcao'] },
  }, 'Ajuste de teste')
  await openFicha(page, ficha.id)
  const pending = page.getByRole('region', { name: 'Pendências da ficha' })
  await expect(pending).toContainText('Escolha pelo menos 2 proficiências.')
  await expect(pending).toContainText('O número de efeitos conhecidos supera o limite de 5.')
  await pending.getByRole('button', { name: 'Corrigir em Mochila' }).tap()
  await expect(tab(page, 'Mochila')).toHaveAttribute('aria-current', 'page')
  await pending.getByRole('button', { name: 'Corrigir em Essência' }).tap()
  await expect(tab(page, 'Essência')).toHaveAttribute('aria-current', 'page')
})
