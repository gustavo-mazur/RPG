import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { expect, test, type Api, type Ficha } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit, type SheetJson } from './support/sheets'

/**
 * A aba Mochila nova, no computador (1919 × 909) e no celular (390 × 844).
 * Com `E2E_CAPTURAS=<pasta>`, guarda uma imagem de cada situação medida.
 */
test.beforeEach(async ({ page }, info) => {
  test.setTimeout(120_000)
  await page.setViewportSize(info.project.name === 'celular' ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  await page.goto('/personagens', { timeout: 60_000 })
  await expect.poll(async () => new URL(page.url()).pathname === '/' || await titulo(page, 'Personagens').count() > 0, { timeout: 30_000 }).toBe(true)
  test.skip(new URL(page.url()).pathname === '/', 'telas novas ainda não trocadas neste endereço')
})

const LONGO = 'Maximiliana Vasconcelos de Albuquerque e Sá Figueiredo Montenegro'
const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
const popup = (page: Page, nome: string) => page.getByRole('dialog', { name: nome, exact: true })
const grupo = (page: Page, nome: 'Preparados' | 'Carregados') => page.getByRole('region', { name: nome, exact: true })
const suporte = (page: Page) => page.getByRole('region', { name: 'Em uso', exact: true })
const caixa = (page: Page) => page.getByRole('region', { name: 'Dinheiro', exact: true })
const sheet = async (api: Api, ficha: Ficha) => (await api.get(ficha.id)).sheet
const acoes = async (api: Api, ficha: Ficha) => (await api.history(ficha.id)).map(a => a.action)
const pronta = async (api: Api, folha: SheetJson, mudanca: SheetJson) => api.act(await api.ready(folha), mudanca, 'Preparo')

const item = (id: string, name: string, mais: SheetJson = {}): SheetJson =>
  ({ id, name, kind: 'item', description: '', quantity: 1, spaces: 1, prepared: false, equipped: false, ...mais })
const comum = (): SheetJson => ({
  capacity: 12, money: 140, trained: ['brancas', 'protecao-1'],
  items: [
    item('arma', 'Machadinha', { kind: 'weapon', prepared: true, equipped: true, melee: true, skill: 'luta', attribute: 'forca', damage: '1d6', damageType: 'Cortante', proficiency: 'brancas', description: 'Cabo curto, presa no cinto.' }),
    item('escudo', 'Escudo de patrulha', { kind: 'shield', prepared: true, equipped: true, spaces: 2, defense: 3, proficiency: 'protecao-1' }),
    item('broquel', 'Broquel', { kind: 'shield', defense: 1 }),
    item('racao', 'Ração', { quantity: 3, description: 'Uma por dia.' }),
  ],
  implants: [{ id: 'olho', name: 'Olho de vigia', description: '', cybernetic: true, days: 3, installed: false }],
})
/** Muito de tudo, com nomes longos. */
const cheia = (): SheetJson => ({
  capacity: 9, money: 1234567.89, trained: ['brancas', 'disparo', 'fogo', 'protecao-1', 'protecao-2', 'ciberneticos', 'essencia'],
  proficiencies: ['Ferramentas de arrombamento e chaves falsas de alta segurança'],
  adjustments: [{ target: 'defense', value: 1, reason: 'Bênção' }],
  items: [
    item('a1', 'Machadinha cerimonial da guarda do setor noroeste', { kind: 'weapon', prepared: true, equipped: true, damage: '1d6', damageType: 'Cortante', melee: true, proficiency: 'brancas', description: 'Cabo curto, presa no cinto, com a marca raspada do antigo dono e um cordão vermelho.' }),
    item('a2', 'Pistola', { kind: 'weapon', prepared: true, equipped: true, damage: '2d6', proficiency: 'fogo' }),
    item('a3', 'Besta', { kind: 'weapon', prepared: true, equipped: true, damage: '1d8', proficiency: 'disparo' }),
    item('e1', 'Escudo de patrulha', { kind: 'shield', prepared: true, equipped: true, defense: 3 }),
    item('p1', 'Armadura pesada de contenção', { kind: 'armor', prepared: true, equipped: true, defense: 5, penalty: 2, penaltyTarget: 'furtividade' }),
    item('k1', 'Kit de primeiros socorros', { kind: 'kit', prepared: true }),
    ...['Corda, 10 m', 'Lanterna', 'Ração', 'Mapa', 'Rádio', 'Cantil'].map((n, i) => item('c' + i, n, { quantity: i + 1, spaces: i === 3 ? null : 1 })),
  ],
  implants: ['Olho de vigia', 'Braço hidráulico de carga pesada', 'Ouvido', 'Pulmão'].map((name, i) => ({ id: 'i' + i, name, description: '', cybernetic: i % 2 === 0, days: i * 5, installed: i < 2 })),
})

async function abrir(page: Page, id: string) {
  await page.goto(`/ficha/${id}?aba=mochila`, { timeout: 60_000 })
  await expect(titulo(page, 'Mochila')).toBeVisible({ timeout: 40_000 })
}

/** Nada passa da janela; no computador nada rola, e as partes não se cobrem nem passam da área. */
async function medir(page: Page, projeto: string, nome: string) {
  await page.waitForLoadState('networkidle')
  await page.mouse.move(0, 0)
  await page.waitForTimeout(1100)
  const comPopup = await page.locator('dialog[open]').count() > 0, celular = projeto === 'celular'
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `${nome}-${projeto}.png`), fullPage: celular && !comPopup })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, nome + ': rolagem lateral').toBeNull()
  if (!celular) expect.soft(baixo, nome + ': rolagem vertical').toBeNull()
  const defeitos = await page.evaluate(({ comPopup, celular }) => {
    const nomeDe = (e: Element) => (e.getAttribute('class') ?? e.tagName) + ' “' + (e.textContent ?? '').trim().slice(0, 30) + '”'
    const visiveis = (seletor: string) => [...document.querySelectorAll(seletor)].filter(e => e.getBoundingClientRect().width > 1)
    const achados: string[] = []
    for (const e of visiveis(comPopup ? 'dialog[open] *' : '.conta-topo > *, .mochila > *, .mochila section, .mochila li')) {
      const c = e.getBoundingClientRect()
      if (c.height > 1 && (c.left < -1 || c.right > innerWidth + 1)) achados.push('fora da janela: ' + nomeDe(e))
    }
    if (comPopup) return achados.slice(0, 6)
    const area = document.querySelector('.conta-area')!.getBoundingClientRect()
    const partes = visiveis('.dv-carga, .mochila-itens, .dv-implantes, .mochila-proficiencias, .dv-suporte')
    for (const [i, a] of partes.entries()) {
      const p = a.getBoundingClientRect()
      if (!celular && p.bottom > area.bottom + 2) achados.push(`passa ${Math.round(p.bottom - area.bottom)} px da área: ` + nomeDe(a))
      for (const b of partes.slice(i + 1)) {
        const q = b.getBoundingClientRect()
        const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
        if (x > 2 && y > 2) achados.push(`sobrepostas em ${Math.round(x)} × ${Math.round(y)}: ${nomeDe(a)} / ${nomeDe(b)}`)
      }
    }
    return achados.slice(0, 8)
  }, { comPopup, celular })
  expect.soft(defeitos, nome).toEqual([])
}

test('leitura: cabe tudo, com dados cheios, normais e vazios', async ({ page, api }, info) => {
  const projeto = info.project.name
  await abrir(page, (await pronta(api, recruit(LONGO), cheia())).id)
  await expect(suporte(page).getByRole('button', { name: /^Arma: Pistola/ })).toBeAttached()
  await medir(page, projeto, 'cheia')
  // No celular a lista já aparece inteira.
  if (projeto === 'celular') await grupo(page, 'Carregados').getByRole('button', { name: /Cantil/ }).click()
  else {
    await page.getByRole('button', { name: 'Ver todos (12)' }).click()
    await medir(page, projeto, 'todos')
    await popup(page, 'Todos os itens').getByRole('button', { name: /Cantil/ }).click()
  }
  await expect(popup(page, 'Cantil')).toBeVisible()
  await abrir(page, (await pronta(api, recruit('Nivaldo Epaminondas'), comum())).id)
  await medir(page, projeto, 'comum')
  await page.getByLabel('Buscar item').fill('racao')
  await expect(grupo(page, 'Carregados').getByRole('listitem')).toHaveCount(1)
  await expect(grupo(page, 'Preparados')).toContainText('Nada encontrado')
  await abrir(page, (await api.ready(recruit('Vazia'))).id)
  await medir(page, projeto, 'vazia')
})

test('item: criar, editar, contar, mover e excluir, com nome no histórico', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await pronta(api, recruit('Nivaldo'), comum())
  await abrir(page, ficha.id)
  await grupo(page, 'Carregados').getByRole('button', { name: 'Novo item carregado' }).click()
  const novo = popup(page, 'Novo item')
  await novo.getByRole('button', { name: 'Salvar' }).click()
  await expect(novo.getByRole('alert')).toHaveText('Escreva o nome.')
  await novo.getByLabel('Nome', { exact: true }).fill('Pistola')
  await novo.getByRole('radio', { name: 'Arma', exact: true }).check({ force: true })
  await novo.getByLabel('Dano base').fill('2d6')
  await novo.getByLabel('Espaços por un.').fill('1.5')
  await novo.getByRole('button', { name: /Proficiência/ }).click()
  await popup(page, 'Proficiência').getByText('Armas de fogo').click()
  await popup(page, 'Proficiência').getByRole('button', { name: 'Escolher' }).click()
  await expect(novo).toContainText('Sem proficiência em Armas de fogo')
  await medir(page, projeto, 'novo-item')
  await novo.getByRole('button', { name: 'Salvar' }).click()
  await expect(grupo(page, 'Carregados').getByRole('button', { name: /Pistola/ })).toBeVisible()
  await expect.poll(async () => (await sheet(api, ficha)).items.at(-1)).toMatchObject({ name: 'Pistola', kind: 'weapon', damage: '2d6', spaces: 1.5, prepared: false, proficiency: 'fogo' })

  await grupo(page, 'Carregados').getByRole('button', { name: /Ração/ }).click()
  const racao = popup(page, 'Ração')
  await medir(page, projeto, 'sobre-item')
  await racao.getByRole('button', { name: 'Aumentar quantidade' }).click()
  await expect(racao.getByRole('group', { name: 'Quantidade' })).toContainText('4')
  await racao.getByRole('button', { name: 'Preparar' }).click()
  await expect(racao.getByRole('button', { name: 'Levar na mochila' })).toBeVisible()
  await racao.getByRole('button', { name: 'Editar' }).click()
  await popup(page, 'Editar item').getByLabel('Descrição').fill('Seca.')
  await popup(page, 'Editar item').getByRole('button', { name: 'Salvar' }).click()
  await expect.poll(async () => (await sheet(api, ficha)).items[3]).toMatchObject({ quantity: 4, prepared: true, description: 'Seca.' })
  await grupo(page, 'Preparados').getByRole('button', { name: /Ração/ }).click()
  await racao.getByRole('button', { name: 'Excluir item' }).click()
  await racao.getByRole('button', { name: 'Excluir', exact: true }).click()
  await expect.poll(async () => (await sheet(api, ficha)).items.length).toBe(4)
  expect((await acoes(api, ficha)).slice(0, 5)).toEqual(['Excluir item: Ração', 'Editar item: Ração', 'Preparar Ração', 'Ração: quantidade 4', 'Novo item: Pistola'])
})

test('em uso: a Defesa e o ataque mudam, e o ataque abre o painel', async ({ page, api }) => {
  const ficha = await pronta(api, recruit('Nivaldo'), comum())
  await abrir(page, ficha.id)
  await grupo(page, 'Carregados').getByRole('button', { name: /Broquel/ }).click()
  const broquel = popup(page, 'Broquel')
  await expect(broquel).toContainText('Defesa de 16 para 14')
  await broquel.getByRole('button', { name: 'Pôr em uso' }).click()
  await expect(suporte(page).getByRole('button', { name: /^Escudo: Broquel/ })).toBeAttached()
  await expect.poll(async () => (await sheet(api, ficha)).items.map((x: SheetJson) => x.equipped)).toEqual([true, false, true, false])
  await broquel.getByRole('button', { name: 'Fechar' }).click()
  await suporte(page).getByRole('button', { name: /^Escudo: Broquel/ }).click()
  await suporte(page).getByRole('button', { name: /Trocar/ }).click()
  const troca = page.getByRole('dialog', { name: 'Pôr em uso: escudo' })
  await troca.getByText('Escudo de patrulha').click()
  await troca.getByRole('button', { name: 'Escolher' }).click()
  await expect(suporte(page).getByRole('button', { name: /^Escudo: Escudo de patrulha/ })).toBeAttached()
  await suporte(page).getByRole('button', { name: /^Armadura: vazio/ }).click()
  await expect(popup(page, 'Novo item').getByRole('radio', { name: 'Armadura' })).toBeChecked()
  await popup(page, 'Novo item').getByRole('button', { name: 'Cancelar' }).click()
  await expect(popup(page, 'Novo item')).toHaveCount(0)
  await grupo(page, 'Preparados').getByRole('button', { name: /Machadinha/ }).click()
  await popup(page, 'Machadinha').getByRole('button', { name: 'Atacar' }).click()
  await expect(page.getByRole('dialog', { name: /Atacar com Machadinha/ })).toBeVisible({ timeout: 20_000 })
})

test('dinheiro: saída, entrada e extrato', async ({ page, api }, info) => {
  const ficha = await pronta(api, recruit('Nivaldo'), comum())
  await abrir(page, ficha.id)
  await page.getByRole('button', { name: 'Dinheiro: 140' }).click()
  await caixa(page).getByRole('textbox', { name: 'Valor' }).fill('500')
  await expect(caixa(page).getByRole('alert')).toContainText('Faltam 360')
  await caixa(page).getByRole('textbox', { name: 'Valor' }).fill('12,5')
  await caixa(page).getByLabel('Motivo').fill('Munição')
  await caixa(page).getByRole('button', { name: 'Confirmar saldo de 127,50' }).click()
  await expect.poll(async () => (await sheet(api, ficha)).money).toBe(127.5)
  await expect(caixa(page).getByRole('textbox', { name: 'Valor' })).toHaveValue('')
  const extrato = page.getByRole('region', { name: 'Extrato', exact: true })
  await expect(extrato.getByRole('listitem').first()).toContainText('Munição')
  await expect(extrato.getByRole('listitem').first()).toContainText('−12,5')
  await caixa(page).getByText('Entrada', { exact: true }).click()
  await caixa(page).getByRole('textbox', { name: 'Valor' }).fill('1000')
  await caixa(page).getByRole('button', { name: /Confirmar saldo/ }).click()
  await expect(extrato.getByRole('listitem').first()).toContainText('+1.000')
  await medir(page, info.project.name, 'extrato')
  expect((await acoes(api, ficha)).slice(0, 2)).toEqual(['Entrada de 1.000', 'Saída de 12,5 · Munição'])
})

test('implantes, proficiências, ajustes e capacidade', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await pronta(api, recruit('Nivaldo'), comum())
  await abrir(page, ficha.id)
  await page.getByRole('button', { name: /Olho de vigia/ }).first().click()
  const olho = popup(page, 'Editar implante')
  await olho.getByText('Instalado', { exact: true }).click()
  await expect(olho).toContainText(/Limite de Sobrecarga de \d+ para/)
  await medir(page, projeto, 'implante')
  await olho.getByRole('button', { name: 'Salvar' }).click()
  await expect.poll(async () => (await sheet(api, ficha)).implants[0].installed).toBe(true)

  await page.getByRole('button', { name: 'Editar proficiências' }).click()
  const prof = popup(page, 'Proficiências')
  await prof.getByText('Armas de fogo', { exact: true }).click()
  await prof.getByRole('button', { name: 'Outra proficiência' }).click()
  await prof.getByRole('textbox', { name: 'Proficiência 1' }).fill('Cofres')
  await medir(page, projeto, 'proficiencias')
  await prof.getByRole('button', { name: 'Salvar' }).click()
  await expect.poll(async () => { const s = await sheet(api, ficha); return [s.trained.length, s.proficiencies] }).toEqual([3, ['Cofres']])

  await page.getByRole('button', { name: /^Ajustes da mesa/ }).click()
  const ajustes = popup(page, 'Ajustes da mesa')
  const antes = (await sheet(api, ficha)).adjustments.length
  await ajustes.getByRole('button', { name: 'Novo ajuste' }).click()
  await ajustes.getByLabel('Modificador', { exact: true }).last().fill('2')
  await ajustes.getByLabel('Motivo').last().fill('Treino')
  await expect(ajustes).toContainText('Defesa de 16 para 18')
  await medir(page, projeto, 'ajustes')
  await ajustes.getByRole('button', { name: 'Salvar' }).click()
  await expect.poll(async () => (await sheet(api, ficha)).adjustments.length).toBe(antes + 1)

  await page.getByRole('button', { name: /^Capacidade/ }).click()
  await popup(page, 'Capacidade da mochila').getByLabel('Espaços').fill('4')
  await popup(page, 'Capacidade da mochila').getByRole('button', { name: 'Salvar' }).click()
  await expect(page.locator('.dv-carga')).toContainText('Acima do limite')
  await expect.poll(async () => (await sheet(api, ficha)).capacity).toBe(4)
})

test('recusa, conflito e sem rede não perdem o que foi escrito', async ({ page, api, guard, context }) => {
  guard.allow(/status of (400|409)|ERR_INTERNET_DISCONNECTED/)
  const ficha = await pronta(api, recruit('Nivaldo'), comum())
  await abrir(page, ficha.id)
  const criar = async (nome: string) => {
    await grupo(page, 'Preparados').getByRole('button', { name: 'Novo item preparado' }).click()
    await popup(page, 'Novo item').getByLabel('Nome', { exact: true }).fill(nome)
    await popup(page, 'Novo item').getByRole('button', { name: 'Salvar' }).click()
  }
  // Recusa: volta para o popup e pode ser salva de novo.
  await page.route('**/actions', rota => rota.request().method() === 'POST'
    ? rota.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message: 'Confira o item.' }) }) : rota.continue())
  await criar('Corda')
  await expect(popup(page, 'Novo item').getByRole('alert')).toContainText('Confira o item.')
  await expect(popup(page, 'Novo item').getByLabel('Nome', { exact: true })).toHaveValue('Corda')
  await page.unroute('**/actions')
  await popup(page, 'Novo item').getByRole('button', { name: 'Salvar' }).click()
  await expect.poll(async () => (await sheet(api, ficha)).items.filter((x: SheetJson) => x.name === 'Corda').length).toBe(1)

  // Conflito: usada a do servidor, o item escrito volta para o popup.
  await api.act(await api.get(ficha.id), { money: 7 }, 'De outro aparelho')
  await criar('Lanterna')
  await page.getByRole('main').getByRole('button', { name: 'Usar a do servidor' }).click()
  await popup(page, 'Usar a do servidor?').getByRole('button', { name: 'Usar a do servidor' }).click()
  await expect(popup(page, 'Novo item').getByLabel('Nome', { exact: true })).toHaveValue('Lanterna', { timeout: 15_000 })
  await popup(page, 'Novo item').getByRole('button', { name: 'Salvar' }).click()
  await expect.poll(async () => { const s = await sheet(api, ficha); return [s.money, s.items.at(-1).name] }).toEqual([7, 'Lanterna'])

  // Sem rede: fica à vista e segue quando a rede volta. A segunda espera no popup.
  await context.setOffline(true)
  await criar('Cantil')
  await expect(grupo(page, 'Preparados').getByRole('button', { name: /Cantil/ })).toBeVisible()
  await criar('Mapa')
  await expect(popup(page, 'Novo item').getByRole('alert')).toBeVisible()
  await expect(popup(page, 'Novo item').getByLabel('Nome', { exact: true })).toHaveValue('Mapa')
  await context.setOffline(false)
  await expect.poll(async () => (await sheet(api, ficha)).items.at(-1).name, { timeout: 15_000 }).toBe('Cantil')
  await popup(page, 'Novo item').getByRole('button', { name: 'Salvar' }).click()
  await expect.poll(async () => (await sheet(api, ficha)).items.at(-1).name).toBe('Mapa')
})

test('sair com a edição aberta avisa', async ({ page, api }) => {
  const ficha = await pronta(api, recruit('Nivaldo'), comum())
  await abrir(page, ficha.id)
  await grupo(page, 'Preparados').getByRole('button', { name: 'Novo item preparado' }).click()
  await popup(page, 'Novo item').getByLabel('Nome', { exact: true }).fill('Corda')
  await page.goBack()
  await expect(popup(page, 'Sair sem salvar?')).toContainText('Mochila')
  await popup(page, 'Sair sem salvar?').getByRole('button', { name: 'Continuar aqui' }).click()
  await expect(popup(page, 'Novo item').getByLabel('Nome', { exact: true })).toHaveValue('Corda')
  await popup(page, 'Novo item').getByRole('button', { name: 'Cancelar' }).click()
  await popup(page, 'Fechar sem salvar?').getByRole('button', { name: 'Fechar sem salvar' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('implante acima do limite de Sobrecarga: módulo, vaga e aviso aparecem inteiros', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await pronta(api, recruit('Nivaldo'), { ...comum(), implants: ['Olho de vigia noturna', 'Braço hidráulico', 'Ouvido'].map((name, i) => ({ id: 'i' + i, name, description: '', cybernetic: true, days: 3, installed: true })), overload: 3 })
  await abrir(page, ficha.id)
  await expect(page.locator('.dv-implantes-excesso')).toBeVisible()
  await medir(page, projeto, 'implante-excesso')
  for (const tamanho of projeto === 'celular' ? [{ width: 390, height: 844 }] : [{ width: 1919, height: 909 }, { width: 1536, height: 730 }, { width: 1366, height: 768 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(tamanho)
    await page.waitForTimeout(300)
    if (process.env.E2E_CAPTURAS) await page.locator('.mochila-implantes').screenshot({ path: join(process.env.E2E_CAPTURAS, `implantes-${tamanho.width}.png`) })
    const [cabe, todo] = await page.locator('.dv-implantes-grade').evaluate(e => [e.clientHeight, e.scrollHeight])
    expect.soft(todo! - cabe!, `implantes cortados em ${tamanho.width}`).toBeLessThanOrEqual(1)
  }
})
