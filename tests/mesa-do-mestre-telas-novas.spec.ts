import { spawn } from 'node:child_process'
import type { Browser, Page } from '@playwright/test'
import { abrirJogar, campanha, foto, pessoas, rolar, tamanho } from './support/campanha'
import { expect, test, type Account } from './support/fixtures'
import { sobra } from './support/medida'

/**
 * A mesa de rolagens do mestre com jogadores de verdade. No computador (1919 × 909) e no celular (390 × 844).
 * Com `E2E_CAPTURAS=<pasta>`, guarda uma imagem de cada situação.
 */
const lista = (page: Page) => page.locator('.mesa-dia .dv-dia'), linhas = (page: Page) => lista(page).getByRole('listitem')
const naBandeja = (page: Page) => page.locator('.mesa-bandeja .dv-caixa-pessoas li')
const revelar = (page: Page) => page.getByRole('button', { name: /^Revelar/ })
const segredo = (page: Page) => page.getByRole('button', { name: 'Rolar em segredo' })
const paraTodos = (page: Page) => page.getByRole('button', { name: 'Rolar para todos' })
const suspense = (page: Page) => page.locator('.jogar-ritual .dv-caixa-aviso')
/** Os dados caem em até 4 s, e a linha só entra na lista depois. */
const PARADOS = { timeout: 12_000 }

async function abrirMesa(browser: Browser, conta: Account, id: string, projeto: string) {
  const contexto = await browser.newContext({ storageState: conta.state, viewport: tamanho(projeto) }), page = await contexto.newPage()
  const ouvindo = page.waitForResponse(r => r.url().endsWith('/rolls') && r.request().method() === 'GET', { timeout: 40_000 })
  await page.goto(`/campanhas/${id}/rolagens`, { timeout: 60_000 })
  expect((await ouvindo).status()).toBe(200)
  await expect(page.locator('.mesa-bandeja canvas')).toBeVisible({ timeout: 20_000 })
  return page
}
const quantasVezes = (page: Page, n: number) => page.locator('.mesa-par label').filter({ hasText: String(n) }).click()
async function montar(page: Page, { d20 = 0, d6 = 0, nome = '', vezes = 1 }) {
  for (let i = 0; i < d20; i++) await page.getByRole('button', { name: 'Pôr um d20' }).click()
  for (let i = 0; i < d6; i++) await page.getByRole('button', { name: 'Pôr um d6' }).click()
  if (nome) await page.getByLabel('Nome (opcional)').fill(nome)
  if (vezes > 1) await quantasVezes(page, vezes)
}
/** O que o servidor manda à conta, sem o site no meio: o que chega aqui, um jogador curioso consegue ler. */
async function escutar(baseURL: string, conta: Account, id: string) {
  const parar = new AbortController(), ouvido = { cru: '', parar: () => parar.abort() }
  const cookie = conta.state.cookies.map(c => `${c.name}=${c.value}`).join('; ')
  const resposta = await fetch(`${baseURL}/api/campaigns/${id}/rolls`, { headers: { cookie }, signal: parar.signal })
  expect(resposta.status).toBe(200)
  void (async () => { for await (const parte of resposta.body!.pipeThrough(new TextDecoderStream())) ouvido.cru += parte })().catch(() => {})
  await expect.poll(() => ouvido.cru).toContain('retry:')
  return ouvido
}
/** O total e o número do grupo cabem dentro da etiqueta. */
const etiquetasInteiras = async (caixa: ReturnType<typeof naBandeja>, onde: string) =>
  expect(await caixa.evaluateAll(etiquetas => etiquetas.filter(e => e.scrollWidth > e.clientWidth).map(e => e.textContent)), onde).toEqual([])
const semTransbordar = async (page: Page, onde: string) => expect((await sobra(page)).lado, onde).toBeNull()

test('o mestre abre a mesa pela campanha, e quem joga vê a recusa com a volta', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(120_000)
  const { id, contaDoMestre, jogadores: [ana] } = await campanha(playwright, baseURL!, ['Vento'])
  const mestre = await (await browser.newContext({ storageState: contaDoMestre.state, viewport: tamanho(name) })).newPage()
  await mestre.goto('/campanhas/' + id)
  await expect(mestre.getByRole('button', { name: 'Mesa de rolagens' })).toBeVisible({ timeout: 20_000 })
  await semTransbordar(mestre, 'campanha')
  await foto(mestre, name, 'botao-na-campanha')
  await mestre.getByRole('button', { name: 'Mesa de rolagens' }).click()
  await expect(mestre).toHaveURL(new RegExp(`/campanhas/${id}/rolagens$`))
  await expect(mestre.getByRole('heading', { name: 'Montar rolagem' })).toBeVisible()
  await expect(mestre.getByText('Nenhuma rolagem nas últimas 12 horas.')).toBeVisible()
  await expect(segredo(mestre)).toBeDisabled()
  await mestre.getByRole('button', { name: 'Voltar à campanha' }).click()
  await expect(mestre).toHaveURL(new RegExp(`/campanhas/${id}$`))

  const jogadora = await (await browser.newContext({ storageState: ana.conta.state, viewport: tamanho(name) })).newPage()
  await jogadora.goto('/campanhas/' + id)
  await expect(jogadora.getByRole('heading', { name: 'Porto Cinza' }).first()).toBeVisible({ timeout: 20_000 })
  await expect(jogadora.getByRole('button', { name: 'Mesa de rolagens' })).toHaveCount(0)
  await jogadora.goto(`/campanhas/${id}/rolagens`)
  await expect(jogadora.getByRole('heading', { name: 'Só para o mestre' })).toBeVisible({ timeout: 20_000 })
  await expect(jogadora.locator('canvas')).toHaveCount(0)
  await foto(jogadora, name, 'recusa')
  await jogadora.getByRole('button', { name: 'Voltar à campanha' }).click()
  await expect(jogadora).toHaveURL(new RegExp(`/campanhas/${id}$`))
  await ana.api.call('GET', `/campaigns/${id}/rolls/today`, undefined, 404)
})

test('a rolagem de cada jogador cai na bandeja e entra na lista, e a oculta vem marcada', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(120_000)
  const { id, contaDoMestre, jogadores: [ana, bia] } = await campanha(playwright, baseURL!, ['Vento', 'Brasa'])
  const page = await abrirMesa(browser, contaDoMestre, id, name)
  await foto(page, name, 'vazia')
  if (name !== 'celular') expect(await sobra(page)).toEqual({ lado: null, baixo: null })
  await rolar(ana, 'a')
  await rolar(bia, 'b', { test: 'Percepção', hidden: true, total: 9 })
  await expect(naBandeja(page)).toHaveCount(2)
  await expect(naBandeja(page).filter({ hasText: 'Vento' }).getByRole('img', { name: 'em segredo' })).toHaveCount(0)
  await expect(naBandeja(page).filter({ hasText: 'Brasa' }).getByRole('img', { name: 'em segredo' })).toHaveCount(1)
  await expect(linhas(page)).toHaveCount(2, PARADOS)
  await expect(linhas(page).filter({ hasText: 'Vento' })).toContainText('21')
  await expect(linhas(page).filter({ hasText: 'Vento' })).not.toContainText('Em segredo')
  await expect(linhas(page).filter({ hasText: 'Brasa' })).toContainText('Em segredo')
  await expect(revelar(page)).toHaveCount(0)
  await foto(page, name, 'jogadores')
  // Trocar um dado muda a linha no lugar, sem criar outra.
  await rolar(ana, 'a', { only: 1, total: 23 })
  await expect(linhas(page).filter({ hasText: 'Vento' })).toContainText('23', PARADOS)
  await expect(linhas(page)).toHaveCount(2)
})

test('a secreta não chega a quem joga, e revelar mostra a mesma rolagem', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(180_000)
  const { id, contaDoMestre, jogadores: [ana, bia] } = await campanha(playwright, baseURL!, ['Vento', 'Brasa'])
  const antes = await escutar(baseURL!, ana.conta, id)
  const jogadora = await abrirJogar(browser, ana, name), page = await abrirMesa(browser, contaDoMestre, id, name)
  await montar(page, { d20: 1, d6: 2, nome: 'Emboscada' })
  await segredo(page).click()
  await expect(naBandeja(page)).toHaveCount(1)
  await expect(naBandeja(page).getByRole('img', { name: 'em segredo' })).toHaveCount(1)
  // Quem conecta agora recebe os últimos segundos: a secreta também não pode vir nesse reenvio.
  const depois = await escutar(baseURL!, ana.conta, id)
  await expect(linhas(page)).toHaveCount(1, PARADOS)
  await expect(linhas(page).first()).toContainText('Em segredo')
  await foto(page, name, 'em-segredo')
  await foto(page, name, 'em-segredo-bandeja', '.mesa-bandeja')
  await page.waitForTimeout(1_000)
  for (const { cru } of [antes, depois]) { expect(cru).not.toMatch(/data:|event:/); expect(cru).not.toContain('Emboscada') }
  expect(await pessoas(jogadora).count()).toBe(0)
  await expect(suspense(jogadora)).toHaveCount(0)

  // Outra rolagem por cima: revelar não pode trazer a linha para o topo.
  await rolar(bia, 'b')
  await expect(linhas(page)).toHaveCount(2, PARADOS)
  await expect(linhas(page).nth(1)).toContainText('Emboscada')
  const total = (await linhas(page).nth(1).locator('.dv-dia-grupo > strong').textContent())!.replace('Total ', '')
  await expect(pessoas(jogadora)).toHaveCount(0, { timeout: 15_000 })
  await revelar(page).focus()
  await page.keyboard.press('Enter')
  const doMestre = pessoas(jogadora).filter({ hasText: 'Mestre' })
  await expect(doMestre).toHaveCount(1)
  await expect(doMestre).toContainText('Emboscada')
  await expect(doMestre.locator('b')).toHaveText(total, PARADOS)
  await foto(jogadora, name, 'revelada-no-jogador')
  await expect(linhas(page)).toHaveCount(2)
  await expect(linhas(page).nth(1)).toContainText('Emboscada')
  await expect(linhas(page).nth(1)).toContainText('Revelada')
  await expect(revelar(page)).toHaveCount(0)
  // O botão sumiu, e quem usa o teclado continua na mesma linha.
  await expect(linhas(page).nth(1)).toBeFocused()
  expect(antes.cru).toContain('Emboscada')
  expect(JSON.parse(antes.cru.match(/event: master\ndata: (.*)/)![1])).toMatchObject({ hidden: false, revealed: true, groups: [{ total: Number(total) }] })
  antes.parar(); depois.parar()
})

test('para todos, com nome e três vezes: três grupos, e a próxima tira os três', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(150_000)
  const { id, contaDoMestre, jogadores: [ana] } = await campanha(playwright, baseURL!, ['Vento'])
  const jogadora = await abrirJogar(browser, ana, name), page = await abrirMesa(browser, contaDoMestre, id, name)
  await montar(page, { d20: 1, d6: 1, nome: 'Guarda · Ataque', vezes: 3 })
  await foto(page, name, 'montada')
  await paraTodos(page).click()
  for (const caixa of [naBandeja(page), pessoas(jogadora)]) {
    await expect(caixa).toHaveCount(3)
    for (const n of [1, 2, 3]) await expect(caixa.nth(n - 1)).toContainText('Guarda · Ataque ' + n)
  }
  await expect(pessoas(jogadora).locator('b')).toHaveCount(3, PARADOS)
  await expect(linhas(page)).toHaveCount(1, PARADOS)
  const totais = (await linhas(page).locator('.dv-dia-grupo > strong').allTextContents()).map(t => t.replace('Total ', ''))
  expect(totais).toHaveLength(3)
  expect(await pessoas(jogadora).locator('b').allTextContents()).toEqual(totais)
  await foto(page, name, 'tres-vezes')
  await foto(jogadora, name, 'tres-vezes-no-jogador')
  for (const caixa of [naBandeja(page), pessoas(jogadora)]) await etiquetasInteiras(caixa, 'três grupos')
  // Rolar não apaga o que está montado; a próxima, de um grupo só, tira os três.
  await expect(page.getByLabel('Nome (opcional)')).toHaveValue('Guarda · Ataque')
  await expect(page.getByLabel('Quantos d20')).toHaveText('1')
  await quantasVezes(page, 1)
  await paraTodos(page).click()
  for (const caixa of [naBandeja(page), pessoas(jogadora)]) await expect(caixa).toHaveCount(1)
  await expect(linhas(page)).toHaveCount(2, PARADOS)
  await expect(revelar(page)).toHaveCount(0)
})

test('o suspense mostra só a frase a quem joga, e a lista não ganha linha', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(150_000)
  const { id, contaDoMestre, jogadores: [ana, bia] } = await campanha(playwright, baseURL!, ['Vento', 'Brasa'])
  const jogadora = await abrirJogar(browser, ana, name), page = await abrirMesa(browser, contaDoMestre, id, name)
  const fazer = page.getByRole('button', { name: 'Fazer suspense' })
  await fazer.click()
  await expect(suspense(jogadora)).toContainText('O mestre rolou em segredo...')
  expect(await pessoas(jogadora).count()).toBe(0)
  await expect(page.getByText('Pronto: o aviso apareceu')).toBeVisible()
  await jogadora.waitForTimeout(1_800)
  await foto(jogadora, name, 'suspense-vazia')
  await foto(jogadora, name, 'suspense-vazia-caixa', '.jogar-ritual')
  await expect(suspense(jogadora)).toHaveCount(0, { timeout: 14_000 })
  await expect(linhas(page)).toHaveCount(0)
  await expect(page.getByText('Nenhuma rolagem nas últimas 12 horas.')).toBeVisible()

  // Com dados na caixa, a frase fica embaixo deles.
  await rolar(bia, 'b')
  await expect(pessoas(jogadora).locator('b')).toHaveCount(1, PARADOS)
  await fazer.click()
  await expect(suspense(jogadora)).toHaveAttribute('data-embaixo', 'true')
  await jogadora.waitForTimeout(1_800)
  await foto(jogadora, name, 'suspense-com-dados')
  await foto(jogadora, name, 'suspense-com-dados-caixa', '.jogar-ritual')
})

test('a cor é do mestre, recarregar mantém a lista, e só Limpar apaga o que está montado', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(150_000)
  const { id, mestre, contaDoMestre, jogadores: [ana] } = await campanha(playwright, baseURL!, ['Vento'])
  await ana.api.call('PATCH', `/characters/${ana.ficha}/dice`, { color: 'azul' })
  const page = await abrirMesa(browser, contaDoMestre, id, name), cor = page.getByRole('group', { name: 'Cor dos seus dados' })
  await expect(cor.getByRole('button', { name: 'Azul, já é de outra pessoa' })).toBeDisabled()
  await cor.getByRole('button', { name: 'Verde' }).click()
  await expect(cor.getByRole('button', { name: 'Verde' })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(async () => (await mestre.call<{ color: string }>('GET', `/campaigns/${id}/dice`)).color).toBe('verde')
  await montar(page, { d6: 2, nome: 'Queda', vezes: 2 })
  await segredo(page).click()
  await expect(linhas(page)).toHaveCount(1, PARADOS)
  expect((await mestre.call<{ roll: { color: string } }[]>('GET', `/campaigns/${id}/rolls/today`))[0].roll.color).toBe('verde')
  await expect(page.getByLabel('Quantos d6')).toHaveText('2')
  await expect(page.getByLabel('Nome (opcional)')).toHaveValue('Queda')
  await expect(page.getByRole('radio', { name: '2', exact: true })).toBeChecked()
  await page.getByRole('button', { name: 'Limpar' }).click()
  await expect(page.getByLabel('Quantos d6')).toHaveText('0')
  await expect(page.getByLabel('Nome (opcional)')).toHaveValue('')
  await expect(page.getByRole('radio', { name: '1', exact: true })).toBeChecked()
  await expect(segredo(page)).toBeDisabled()

  const antes = await linhas(page).textContent()
  await page.reload()
  await expect(linhas(page)).toHaveCount(1, { timeout: 20_000 })
  expect(await linhas(page).textContent()).toBe(antes)
  await expect(linhas(page)).toContainText('Queda')
  await expect(revelar(page)).toBeVisible()
  await expect(cor.getByRole('button', { name: 'Verde' })).toHaveAttribute('aria-pressed', 'true')
})

test('cheia, com lista longa e nome comprido, nada sai da janela', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(240_000)
  const longo = 'A Convergência dos Últimos Guardiões do Porto Cinza e das Terras Além do Véu Roxo'.slice(0, 80)
  const { id, mestre, contaDoMestre, jogadores } = await campanha(playwright, baseURL!, ['Vento', 'Brasa', 'Maria Antônia das Neves Cavalcanti', 'Nó'], longo)
  const dez = [20, 12, 10, 8, 6, 6, 4, 20, 8, 10].map((faces, i) => ({ faces, value: 1 + i % 4, kept: i !== 4 }))
  const doMestre = (rolagem: string, mudanca: object = {}) => mestre.call('POST', `/campaigns/${id}/rolls`, {
    id: rolagem, test: 'Guarda da Torre · Ataque', set: 'circuito', hidden: false, groups: Array.from({ length: 6 }, (_, i) => ({ dice: dez, total: 20 + i })), ...mudanca,
  })
  for (let i = 0; i < 18; i++) await (i % 3 ? rolar(jogadores[i % 4], 'x' + i, { test: ['Luta', 'Percepção', 'Conjuração: Vendaval das Mil Lâminas'][i % 3], hidden: i % 5 === 0 })
    : doMestre('x' + i, { hidden: i % 2 === 0, groups: [{ dice: dez.slice(0, 1 + i % 10), total: 12 }] }))
  const page = await abrirMesa(browser, contaDoMestre, id, name)
  await expect(linhas(page)).toHaveCount(18, { timeout: 20_000 })
  // Sem a queda: com 76 dados, o 3D por software ainda estaria no ar quando a etiqueta sai.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const encher = async (vez: string) => {
    await doMestre('cheia' + vez)
    await Promise.all(jogadores.map((j, i) => rolar(j, 'cheia' + vez, { set: i % 2 ? 'astrolabio' : 'circuito', hidden: i === 1 })))
    await expect(naBandeja(page).locator('b')).toHaveCount(10, PARADOS)
    await page.waitForTimeout(2_500)
  }
  for (const [largura, altura] of name === 'celular' ? [[390, 844]] : [[1919, 909], [1366, 768], [1100, 800]]) {
    await page.setViewportSize({ width: largura, height: altura })
    await encher(String(largura))
    await foto(page, name, 'cheia-' + largura)
    await etiquetasInteiras(naBandeja(page), 'etiquetas em ' + largura)
    await foto(page, name, `cheia-${largura}-bandeja`, '.mesa-bandeja')
    if (largura === 1919) expect(await sobra(page)).toEqual({ lado: null, baixo: null })
    else await semTransbordar(page, String(largura))
  }
  await lista(page).scrollIntoViewIfNeeded()
  expect(await lista(page).evaluate(no => no.scrollHeight > no.clientHeight && no.scrollWidth <= no.clientWidth)).toBe(true)
  await foto(page, name, 'lista-longa', '.mesa-dia')
})

// Mexe no servidor, então só roda com o comando que desliga a API, espera uns 12 s e a liga de novo.
test('a API reinicia, e a mesa e a Jogar voltam a receber sozinhas', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  const reiniciar = process.env.E2E_REINICIAR_API
  test.skip(!reiniciar, 'sem E2E_REINICIAR_API')
  test.setTimeout(180_000)
  const { id, contaDoMestre, jogadores: [ana, bia] } = await campanha(playwright, baseURL!, ['Vento', 'Brasa'])
  const jogadora = await abrirJogar(browser, ana, name), page = await abrirMesa(browser, contaDoMestre, id, name)
  const aviso = page.getByText('A mesa parou de receber as rolagens. Ela tenta voltar sozinha.')
  await montar(page, { d20: 1, nome: 'Emboscada' })
  await expect(aviso).toHaveCount(0)
  spawn(reiniciar!, { shell: true, detached: true, stdio: 'ignore' }).unref()
  await expect(aviso).toBeVisible({ timeout: 30_000 })
  await foto(page, name, 'sem-conexao')
  await semTransbordar(page, 'aviso')
  // O aviso fica até a conexão voltar: não pode cobrir os botões de rolar.
  await segredo(page).click({ trial: true })
  await expect(aviso).toHaveCount(0, { timeout: 60_000 })
  await expect(page.getByLabel('Nome (opcional)')).toHaveValue('Emboscada')
  // A Jogar tenta no próprio passo: espera ela também estar ouvindo.
  await expect.poll(async () => { await rolar(bia, 'volta-' + Date.now()); return pessoas(jogadora).count() }, { timeout: 60_000, intervals: [3_000] }).toBe(1)
  await expect(naBandeja(page)).toHaveCount(1)
  await expect(linhas(page).first()).toContainText('Brasa', PARADOS)
})
