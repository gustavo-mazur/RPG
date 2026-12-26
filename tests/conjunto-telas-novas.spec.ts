import { connect, createServer, type Socket } from 'node:net'
import type { Browser, Page } from '@playwright/test'
import { campanha, escutar, foto, pessoas, tamanho, type Jogador } from './support/campanha'
import { expect, test, type Account } from './support/fixtures'
import { sobra } from './support/medida'

/**
 * A rolagem em conjunto com um mestre e jogadores de verdade. No computador (1919 × 909) e no celular (390 × 844).
 * Com `E2E_CAPTURAS=<pasta>`, guarda uma imagem de cada situação.
 */
type Evento = { nome: string; quando: number; dados: string }
type Diario = { eventos: Evento[]; quedas: number[] }
type Dado = { faces: number; value: number; kept: boolean }
type Rolagem = { id: string; test: string; dice: Dado[]; total: number }
const PARADOS = { timeout: 20_000 }

const daMesa = (page: Page) => page.locator('.mesa-bandeja .dv-caixa-pessoas li')
const caixa = (page: Page) => page.getByRole('dialog', { name: 'Rolagem em conjunto', exact: true })
const naCaixa = (page: Page) => caixa(page).locator('.dv-caixa-pessoas li')
const linhas = (page: Page) => caixa(page).locator('.dv-dia-linha')
const doDia = (page: Page) => page.locator('.mesa-dia .dv-dia-linha')
const chamado = (page: Page) => page.getByRole('dialog', { name: 'O mestre chamou uma rolagem em conjunto' })
const faixa = (page: Page) => page.locator('.conjunto-faixa')
const painel = (page: Page) => page.locator('dialog.dv-rolagem[open]')
const botao = (page: Page, nome: string) => painel(page).getByRole('button', { name: nome, exact: true })
const soltar = (page: Page) => page.getByRole('button', { name: 'Soltar os dados' })
const andamento = (page: Page) => page.getByRole('region', { name: 'Rolagem em conjunto', exact: true })
const situacao = (page: Page, nome: string) => page.locator('.mesa-do-mestre .dv-prontos li').filter({ hasText: nome }).locator('.dv-prontos-situacao')
const diario = (page: Page) => page.evaluate(() => (window as unknown as { diario: Diario }).diario)

/** Anota a hora em que cada evento da campanha chegou e a hora em que os dados de alguém entraram na bandeja. */
async function abrir(browser: Browser, conta: Account, projeto: string, caminho: string) {
  const contexto = await browser.newContext({ storageState: conta.state, viewport: tamanho(projeto) })
  await contexto.addInitScript(() => {
    const diario: Diario = { eventos: [], quedas: [] }, Nativo = window.EventSource
    Object.assign(window, {
      diario,
      EventSource: class extends Nativo {
        constructor(url: string | URL, opcoes?: EventSourceInit) {
          super(url, opcoes)
          for (const nome of ['message', 'master', 'joint', 'release']) this.addEventListener(nome, e => diario.eventos.push({ nome, quando: Date.now(), dados: (e as MessageEvent).data }))
        }
      },
    })
    let havia = false
    new MutationObserver(() => {
      const ha = !!document.querySelector('.conjunto-bandeja .dv-caixa-pessoas li, .mesa-bandeja .dv-caixa-pessoas li')
      if (ha && !havia) diario.quedas.push(Date.now())
      havia = ha
    }).observe(document, { subtree: true, childList: true })
  })
  const page = await contexto.newPage()
  const ouvindo = page.waitForResponse(r => r.url().endsWith('/rolls') && r.request().method() === 'GET', { timeout: 40_000 })
  await page.goto(caminho, { timeout: 60_000 })
  expect((await ouvindo).status()).toBe(200)
  await expect.poll(async () => (await diario(page)).eventos.length, { timeout: 20_000 }).toBeGreaterThan(0)
  return page
}
const abrirFicha = async (browser: Browser, j: Jogador, projeto: string, aba = 'jogar', site = '') => {
  const page = await abrir(browser, j.conta, projeto, `${site}/ficha/${j.ficha}?aba=${aba}`)
  await expect(page.getByRole('banner').getByRole('button', { name: 'Dados' })).toBeVisible({ timeout: 40_000 })
  return page
}
async function abrirMesa(browser: Browser, conta: Account, id: string, projeto: string) {
  const page = await abrir(browser, conta, projeto, `/campanhas/${id}/rolagens`)
  await expect(page.locator('.mesa-bandeja canvas')).toBeVisible({ timeout: 30_000 })
  return page
}

/** Uma ponte até o site que cai de verdade: `setOffline` não derruba uma conexão de eventos já aberta. */
async function ponte(baseURL: string) {
  const { hostname, port } = new URL(baseURL), abertas = new Set<Socket>()
  let caida = false
  const servidor = createServer(de => {
    if (caida) return void de.destroy()
    const ate = connect(Number(port), hostname)
    for (const [este, outro] of [[de, ate], [ate, de]]) {
      abertas.add(este)
      este.on('error', () => {}).on('close', () => { abertas.delete(este); outro.destroy() }).pipe(outro)
    }
  })
  await new Promise<void>(pronta => servidor.listen(0, '127.0.0.1', pronta))
  return {
    url: `http://127.0.0.1:${(servidor.address() as { port: number }).port}`,
    cair() { caida = true; abertas.forEach(s => s.destroy()) },
    voltar() { caida = false },
    fechar() { caida = true; abertas.forEach(s => s.destroy()); servidor.close() },
  }
}

/** O mestre chama pela tela: a perícia (ou livre) e quem fica de fora. */
async function chamar(page: Page, { pericia, fora = [], retrato }: { pericia?: string; fora?: string[]; retrato?: () => Promise<void> } = {}) {
  await page.getByRole('button', { name: 'Rolagem em conjunto', exact: true }).click()
  const janela = page.getByRole('dialog', { name: 'Rolagem em conjunto', exact: true })
  await expect(janela.getByRole('button', { name: 'Chamar', exact: true })).toBeEnabled()
  if (pericia) {
    await janela.getByRole('button', { name: /Perícia/ }).click()
    const escolha = page.getByRole('dialog', { name: 'Qual perícia?' })
    await escolha.locator('.dv-campos-opcao', { hasText: pericia }).click()
    await escolha.getByRole('button', { name: 'Escolher', exact: true }).click()
    await expect(escolha).toHaveCount(0)
  }
  for (const nome of fora) await janela.getByRole('checkbox', { name: new RegExp('^' + nome) }).uncheck({ force: true })
  await retrato?.()
  await janela.getByRole('button', { name: 'Chamar', exact: true }).click()
  await expect(andamento(page)).toBeVisible()
}
const chamarPelaApi = (mestre: { call: (m: string, p: string, d?: unknown) => Promise<unknown> }, id: string, jogadores: Jogador[], skill: string | null) =>
  mestre.call('POST', `/campaigns/${id}/joint`, { skill, characters: jogadores.map(j => j.ficha) }) as Promise<{ id: string }>
const DADOS = [{ faces: 20, value: 17, kept: true }, { faces: 6, value: 4, kept: true }, { faces: 8, value: 1, kept: false }, { faces: 4, value: 3, kept: false }]
const prontoPelaApi = (j: Jogador, joint: string, id: string, mudanca: object = {}) => j.api.call('POST', `/characters/${j.ficha}/joint`, {
  joint, roll: { id, test: 'Percepção', set: 'circuito', total: 21, only: null, hidden: false, dice: DADOS, ...mudanca },
})
const painelAberto = async (page: Page) => {
  await expect(painel(page)).toHaveAttribute('data-fase', 'dentro')
  await expect(painel(page).locator('.dv-rolagem-bandeja canvas')).toBeVisible({ timeout: 30_000 })
}
async function preparar(page: Page) {
  await chamado(page).getByRole('button', { name: 'Preparar', exact: true }).click()
  await painelAberto(page)
}
/** Toca em "Pronto" e devolve os dados que saíram do aparelho. */
async function ficarPronto(page: Page) {
  const pedido = page.waitForRequest(r => r.method() === 'POST' && r.url().endsWith('/joint'))
  await botao(page, 'Pronto').click()
  const { roll } = (await pedido).postDataJSON() as { roll: Rolagem }
  expect(await (await (await pedido).response())!.text()).toBe('{"ok":true}')
  return roll
}
async function esperando(page: Page) {
  await expect(caixa(page).getByRole('button', { name: 'Voltar a preparar' })).toBeEnabled({ timeout: 15_000 })
  await expect(caixa(page).locator('canvas')).toBeVisible({ timeout: 30_000 })
  await expect(painel(page)).toHaveCount(0)
  expect(await naCaixa(page).count()).toBe(0)
  expect(await linhas(page).count()).toBe(0)
}
const semRolar = async (page: Page, projeto: string, onde: string) => {
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, onde + ': lado').toBeNull()
  if (projeto !== 'celular') expect.soft(baixo, onde + ': baixo').toBeNull()
}
const nasFichas = (page: Page) => painel(page).locator('.dv-rolagem-dado').evaluateAll(l => l.map(f => Number(f.querySelector('.dv-rolagem-face b')?.textContent ?? NaN)))
/** O total de cada pessoa na caixa, depois que todos param. */
async function totais(etiquetas: ReturnType<typeof naCaixa>, quantos: number) {
  await expect(etiquetas.locator('b')).toHaveCount(quantos, PARADOS)
  return Object.fromEntries(await etiquetas.evaluateAll(l => l.map(e => [e.querySelector('span')!.textContent, Number(e.querySelector('b')!.textContent)])))
}
/** O total não sai da etiqueta. */
const cabem = async (etiquetas: ReturnType<typeof naCaixa>) => expect.soft(await etiquetas.evaluateAll(l => l.filter(e => e.querySelector('b')!.getBoundingClientRect().right > e.getBoundingClientRect().right - 2).map(e => e.textContent))).toEqual([])
const soltura = async (page: Page) => (await diario(page)).eventos.filter(e => e.nome === 'release')

test('perícia pedida: do chamado à cobrança, com os dados de todos caindo juntos', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(300_000)
  const { id, contaDoMestre, jogadores } = await campanha(playwright, baseURL!, ['Vento', 'Brasa', 'Nó']), [ana, bia, caio] = jogadores
  const cru = await escutar(baseURL!, caio.conta, id), cruDoMestre = await escutar(baseURL!, contaDoMestre, id)
  const mestre = await abrirMesa(browser, contaDoMestre, id, name)
  const a = await abrirFicha(browser, ana, name), b = await abrirFicha(browser, bia, name, 'mochila'), c = await abrirFicha(browser, caio, name, 'anotacoes')
  const cobrancas: string[] = []
  a.on('request', r => { if (r.method() === 'POST' && r.url().endsWith('/actions')) cobrancas.push(r.url()) })
  await foto(mestre, name, 'mestre-sem-chamado')
  await semRolar(mestre, name, 'mesa sem chamado')
  const medida = () => mestre.locator('.mesa-bandeja').evaluate(no => [no.clientWidth, no.clientHeight]), antes = await medida()
  await chamar(mestre, { pericia: 'Resistência', retrato: () => foto(mestre, name, 'mestre-chamar') })
  expect(await medida(), 'a bandeja do mestre não muda de tamanho').toEqual(antes)
  for (const [page, aba] of [[a, 'jogar'], [b, 'mochila'], [c, 'anotacoes']] as const) {
    await expect(chamado(page)).toBeVisible()
    await expect(chamado(page).getByText('Resistência')).toBeVisible()
    await page.waitForTimeout(500)
    await foto(page, name, 'chamado-na-' + aba)
    await semRolar(page, name, 'chamado na ' + aba)
  }
  await expect(situacao(mestre, 'Vento')).toHaveText('Preparando')
  await expect(soltar(mestre)).toBeDisabled()
  await foto(mestre, name, 'mestre-com-chamado')
  await semRolar(mestre, name, 'mesa com chamado')

  await preparar(a)
  await painel(a).getByRole('checkbox', { name: 'Defesa ativa' }).check({ force: true })
  await painel(a).getByRole('checkbox', { name: /Bloqueio Firme/ }).check({ force: true })
  await expect(painel(a).getByRole('checkbox', { name: 'Rolar em segredo' })).toHaveCount(0)
  await foto(a, name, 'painel-pronto')
  await semRolar(a, name, 'painel')
  const primeira = await ficarPronto(a)
  await esperando(a)
  await expect(situacao(mestre, 'Vento')).toHaveText('Pronto')
  await expect(situacao(mestre, 'Brasa')).toHaveText('Preparando')
  await a.waitForTimeout(700)
  await foto(a, name, 'espera')
  const daCaixa = () => caixa(a).locator('.conjunto-bandeja').evaluate(no => [no.clientWidth, no.clientHeight]), naEspera = await daCaixa()
  await semRolar(a, name, 'espera')

  // Voltar atrás: o painel volta com as opções marcadas, sem mostrar o que saiu.
  await caixa(a).getByRole('button', { name: 'Voltar a preparar' }).click()
  await painelAberto(a)
  await expect(situacao(mestre, 'Vento')).toHaveText('Preparando')
  await expect(painel(a).getByRole('checkbox', { name: /Bloqueio Firme/ })).toBeChecked()
  expect((await nasFichas(a)).every(Number.isNaN)).toBe(true)
  const daAna = await ficarPronto(a)
  expect(daAna.id).not.toBe(primeira.id)
  await esperando(a)

  await preparar(b)
  const daBia = await ficarPronto(b)
  await esperando(b)
  await expect(caixa(b).locator('.dv-caixa-aviso', { hasText: 'Esperando Nó' })).toBeVisible()
  await expect(mestre.getByText('Prontos: 2 de 3.')).toBeVisible()
  await foto(mestre, name, 'mestre-dois-prontos')
  // Nem o evento, nem a lista do dia, nem a conexão crua contam o que saiu.
  for (const { cru: texto } of [cru, cruDoMestre]) expect(texto).not.toMatch(/dice|total|value|release/)
  for (const page of [mestre, a, b, c]) for (const e of (await diario(page)).eventos) { expect(e.nome).toBe('joint'); expect(e.dados).not.toMatch(/dice|total|value/) }
  expect(await doDia(mestre).count()).toBe(0)

  await preparar(c)
  // Já de olho: na bandeja do mestre os dados ficam só alguns segundos.
  const naMesa = totais(daMesa(mestre), 3).then(async t => { await foto(mestre, name, 'mestre-queda-3'); return t })
  const daCaio = await ficarPronto(c)
  const queda = Object.fromEntries([['Vento', daAna], ['Brasa', daBia], ['Nó', daCaio]].map(([nome, r]) => [nome, (r as Rolagem).total]))
  expect(await Promise.all([naMesa, ...[a, b, c].map(page => totais(naCaixa(page), 3))])).toEqual([queda, queda, queda, queda])
  const horas = await Promise.all([mestre, a, b, c].map(async page => {
    const eventos = await soltura(page)
    expect(eventos).toHaveLength(1)
    return { evento: eventos[0].quando, queda: (await diario(page)).quedas.at(-1)! }
  }))
  const base = Math.min(...horas.map(h => h.evento))
  console.log(`[${name}] ms desde o primeiro evento (mestre, a, b, c):`, horas.map(h => `${h.evento - base}→${h.queda - base}`).join('  '))
  expect(Math.max(...horas.map(h => h.evento)) - base).toBeLessThan(500)
  expect((await diario(a)).quedas).toHaveLength(1)
  await expect(linhas(a)).toHaveCount(3, PARADOS)
  await a.waitForTimeout(800)
  await foto(a, name, 'queda-3')
  expect(await daCaixa(), 'de outro tamanho, os dados cairiam de novo').toEqual(naEspera)
  for (const etiquetas of [naCaixa(a), daMesa(mestre)]) await cabem(etiquetas)
  await semRolar(a, name, 'queda')
  await expect(doDia(mestre)).toHaveCount(3, PARADOS)
  for (const [nome, total] of Object.entries(queda)) await expect(doDia(mestre).filter({ hasText: nome }).locator('strong')).toHaveText('Total ' + total)
  await expect(andamento(mestre)).toHaveCount(0)
  expect(await medida()).toEqual(antes)

  await caixa(a).getByRole('button', { name: 'Voltar ao teste' }).click()
  await painelAberto(a)
  expect(await nasFichas(a)).toEqual(daAna.dice.map(d => d.value))
  await expect(painel(a).locator('.dv-rolagem-placa strong')).toHaveText(String(daAna.total))
  await a.waitForTimeout(500)
  await foto(a, name, 'de-volta-ao-teste')
  expect((await ana.api.get(ana.ficha)).sheet.pe, 'nada cobrado antes de confirmar').toBe(8)
  await botao(a, 'Confirmar').dblclick()
  await expect(painel(a)).toHaveCount(0)
  await expect.poll(async () => (await ana.api.get(ana.ficha)).sheet.pe).toBe(7)
  await a.waitForTimeout(1_000)
  expect(cobrancas).toHaveLength(1)
  expect((await ana.api.get(ana.ficha)).sheet.pe).toBe(7)
  await expect(doDia(mestre)).toHaveCount(3)
  cru.parar(); cruDoMestre.parar()
})

test('quem não foi chamado não vê, o mestre solta sem quem demora e também cancela', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(240_000)
  const { id, contaDoMestre, jogadores: [ana, bia, caio] } = await campanha(playwright, baseURL!, ['Vento', 'Brasa', 'Nó'])
  const mestre = await abrirMesa(browser, contaDoMestre, id, name)
  const a = await abrirFicha(browser, ana, name), b = await abrirFicha(browser, bia, name), c = await abrirFicha(browser, caio, name)
  await chamar(mestre, { pericia: 'Percepção', fora: ['Nó'] })
  await expect(chamado(a)).toBeVisible()
  await expect(chamado(b)).toBeVisible()
  await expect(situacao(mestre, 'Nó')).toHaveCount(0)
  await c.waitForTimeout(600)
  await expect(chamado(c)).toHaveCount(0)
  await expect(faixa(c)).toHaveCount(0)
  await preparar(b)
  await expect(botao(b, 'Pronto')).toBeEnabled()
  await preparar(a)
  const daAna = await ficarPronto(a)
  await esperando(a)
  await soltar(mestre).click()
  await Promise.all([
    expect(pessoas(c).filter({ hasText: 'Vento' })).toHaveCount(1),
    expect(faixa(b)).toContainText('O mestre soltou os dados sem você.').then(() => b.waitForTimeout(350)).then(() => foto(b, name, 'sem-voce')),
    totais(naCaixa(a), 1).then(t => expect(t).toEqual({ Vento: daAna.total })),
  ])
  // Quem demorou fica no painel, que volta a rolar como sempre.
  await expect(botao(b, 'Rolar')).toBeEnabled()
  await expect(botao(b, 'Pronto')).toHaveCount(0)
  await expect(doDia(mestre)).toHaveCount(1, PARADOS)
  await caixa(a).getByRole('button', { name: 'Fechar', exact: true }).click()
  await expect(caixa(a)).toHaveCount(0)

  // O painel de antes, ainda aberto, não é deste chamado, que pede outra perícia.
  await chamar(mestre, { pericia: 'Luta' })
  await expect(chamado(a)).toBeVisible()
  await expect(faixa(b)).toContainText('O mestre chamou')
  await expect(botao(b, 'Rolar')).toBeEnabled()
  await mestre.getByRole('button', { name: 'Cancelar a rolagem em conjunto' }).click()
  await expect(andamento(mestre)).toHaveCount(0)
  await expect(chamado(a)).toHaveCount(0)
  await expect(faixa(a)).toContainText('A rolagem em conjunto acabou.')
  await expect(faixa(b)).toContainText('A rolagem em conjunto acabou.')
  await a.waitForTimeout(400)
  await foto(a, name, 'cancelada')
  await expect(faixa(a)).toHaveCount(0, { timeout: 14_000 })
})

test('livre: cada um rola um teste diferente, e as mudanças de depois chegam aos outros', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(300_000)
  const { id, contaDoMestre, jogadores } = await campanha(playwright, baseURL!, ['Vento', 'Brasa', 'Nó'])
  const mestre = await abrirMesa(browser, contaDoMestre, id, name), paginas: Page[] = []
  for (const j of jogadores) paginas.push(await abrirFicha(browser, j, name))
  const [a, b, c] = paginas
  const escolher = async (page: Page, grupo: string, item?: RegExp) => {
    await chamado(page).locator('label', { hasText: grupo }).first().click()
    if (item) await chamado(page).locator('.dv-rolagem-opcao', { hasText: item }).click()
    await page.waitForTimeout(350)
    await foto(page, name, 'livre-' + grupo.toLowerCase().replace(/[^a-z]/g, ''))
    await semRolar(page, name, 'livre ' + grupo)
    await preparar(page)
  }
  await chamar(mestre)
  await expect(chamado(a)).toBeVisible()
  await a.waitForTimeout(500)
  await foto(a, name, 'livre-pericias')
  await expect(chamado(a).getByRole('button', { name: 'Preparar', exact: true })).toBeDisabled()
  await escolher(a, 'Ataques', /desarmado/i)
  const daAna = await ficarPronto(a)
  await escolher(b, 'Manifestações', /Vendaval/)
  const daBia = await ficarPronto(b)
  await escolher(c, 'Dados livres')
  await painel(c).getByRole('button', { name: 'Pôr um d20' }).click()
  await painel(c).getByRole('button', { name: 'Pôr um d6' }).click()
  const daCaio = await ficarPronto(c), queda = { Vento: daAna.total, Brasa: daBia.total, Nó: daCaio.total }
  expect(new Set([daAna, daBia, daCaio].map(r => r.test)).size).toBe(3)
  for (const page of paginas) expect(await totais(naCaixa(page), 3)).toEqual(queda)
  await expect(linhas(a)).toHaveCount(3, PARADOS)
  await a.waitForTimeout(500)
  await foto(a, name, 'livre-queda')
  await cabem(naCaixa(a))
  for (const [page, r] of [[b, daBia], [c, daCaio]] as const) {
    await caixa(page).getByRole('button', { name: 'Voltar ao teste' }).click()
    await painelAberto(page)
    expect(await nasFichas(page)).toEqual(r.dice.map(d => d.value))
  }

  // Outra rodada, com a perícia que deixa trocar e rerrolar.
  await caixa(a).getByRole('button', { name: 'Fechar', exact: true }).click()
  for (const page of [b, c]) { await page.keyboard.press('Escape'); await expect(painel(page)).toHaveCount(0) }
  await chamar(mestre, { pericia: 'Resistência' })
  const rolls: Rolagem[] = []
  for (const page of paginas) {
    await preparar(page)
    if (page === b) await painel(b).locator('label', { hasText: 'Vig' }).first().click()
    rolls.push(await ficarPronto(page))
  }
  for (const page of paginas) await totais(naCaixa(page), 3)
  await caixa(b).getByRole('button', { name: 'Voltar ao teste' }).click()
  await painelAberto(b)
  const antes = rolls[1], fora = antes.dice.findIndex(d => !d.kept), avisos = async () => (await diario(a)).eventos.filter(e => e.nome === 'message').map(e => JSON.parse(e.dados))
  expect(fora).toBeGreaterThan(0)
  await painel(b).locator('.dv-rolagem-dado').nth(fora).locator('button').first().click()
  await expect.poll(async () => (await avisos()).at(-1)?.dice[fora].kept).toBe(true)
  const trocada = (await avisos()).at(-1)
  for (const page of [a, c]) await expect(naCaixa(page).filter({ hasText: 'Brasa' }).locator('b')).toHaveText(String(trocada.total), PARADOS)
  await painel(b).getByRole('button', { name: /^Rerrolar o d\d+, Vigor/ }).click()
  await expect.poll(async () => (await avisos()).at(-1)?.only).toBe(1)
  const rerrolada = (await avisos()).at(-1)
  for (const page of [a, c]) await expect(naCaixa(page).filter({ hasText: 'Brasa' }).locator('b')).toHaveText(String(rerrolada.total), PARADOS)
  expect(await naCaixa(a).filter({ hasText: 'Vento' }).locator('b').textContent()).toBe(String(rolls[0].total))
  await expect(linhas(a).filter({ hasText: 'Brasa' }).locator('strong')).toHaveText('Total ' + rerrolada.total, PARADOS)
  await expect(doDia(mestre).filter({ hasText: 'Brasa' }).first().locator('strong')).toHaveText('Total ' + rerrolada.total, PARADOS)
})

test('o chamado que chega com alguém digitando ou com dados na mesa não tira nada do lugar', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(240_000)
  const { id, mestre, jogadores } = await campanha(playwright, baseURL!, ['Vento', 'Brasa', 'Nó']), [ana, bia, caio] = jogadores
  const a = await abrirFicha(browser, ana, name), c = await abrirFicha(browser, caio, name, 'anotacoes')
  // Dados na mesa do mesmo teste que o mestre vai pedir.
  await a.evaluate(() => {
    const no = document.querySelector('.ficha')!
    let fibra = (no as unknown as Record<string, any>)[Object.keys(no).find(k => k.startsWith('__reactFiber$'))!]
    while (fibra && typeof fibra.memoizedProps?.value !== 'function') fibra = fibra.return
    fibra.memoizedProps.value({ tipo: 'pericia', id: 'percepcao' })
  })
  await painelAberto(a)
  await botao(a, 'Rolar').click()
  await expect(botao(a, 'Confirmar')).toBeEnabled(PARADOS)
  const meus = await nasFichas(a)
  // Escrevendo uma anotação.
  await c.getByRole('button', { name: 'Nova nota' }).click()
  const nota = c.getByRole('textbox', { name: 'Texto da nota' })
  await nota.click()
  await nota.fill('O portão do cais ')
  const joint = await chamarPelaApi(mestre, id, jogadores, 'percepcao')
  await expect(faixa(a)).toContainText('O mestre chamou')
  await expect(faixa(c)).toContainText('O mestre chamou')
  await expect(chamado(a)).toHaveCount(0)
  await expect(chamado(c)).toHaveCount(0)
  await expect(nota).toBeFocused()
  await c.keyboard.type('range à noite.')
  await expect(nota).toHaveValue('O portão do cais range à noite.')
  await c.waitForTimeout(400)
  await foto(c, name, 'faixa-digitando')
  await foto(a, name, 'faixa-sobre-o-painel')
  await semRolar(c, name, 'faixa nas anotações')
  expect(await nasFichas(a)).toEqual(meus)

  // Pela faixa, o painel do chamado abre com os dados de antes, e "Pronto" avisa que joga outros.
  await faixa(a).getByRole('button', { name: 'Ver' }).click()
  await preparar(a)
  expect(await nasFichas(a)).toEqual(meus)
  await expect(painel(a).getByText('“Pronto” joga novos dados no lugar destes.')).toBeVisible()
  await foto(a, name, 'pronto-com-dados-na-mesa')
  const daAna = await ficarPronto(a)
  await esperando(a)
  await caixa(a).getByRole('button', { name: 'Voltar a preparar' }).click()
  await painelAberto(a)
  expect(await nasFichas(a), 'os dados de antes voltam').toEqual(meus)
  const segunda = await ficarPronto(a)
  expect(segunda.id).not.toBe(daAna.id)
  await esperando(a)
  // Com a caixa fechada, a faixa leva de volta a ela, e a queda abre a caixa de novo.
  await caixa(a).getByRole('button', { name: 'Fechar', exact: true }).click()
  await expect(faixa(a)).toContainText('Você está pronto')
  await a.waitForTimeout(500)
  await foto(a, name, 'faixa-pronto-na-jogar')
  await semRolar(a, name, 'faixa na Jogar')
  await prontoPelaApi(bia, joint.id, 'b1')
  await prontoPelaApi(caio, joint.id, 'c1')
  expect(await totais(naCaixa(a), 3)).toEqual({ Vento: segunda.total, Brasa: 21, Nó: 21 })
  await expect(nota).toHaveValue('O portão do cais range à noite.')
})

test('sem rede na hora da queda, e recarregar depois de "Pronto"', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(240_000)
  const { id, mestre, jogadores } = await campanha(playwright, baseURL!, ['Vento', 'Brasa', 'Nó']), [ana, bia, caio] = jogadores
  const joint = await chamarPelaApi(mestre, id, jogadores, 'percepcao')
  const rede = await ponte(baseURL!)
  const a = await abrirFicha(browser, ana, name, 'jogar', rede.url), b = await abrirFicha(browser, bia, name)
  await preparar(a)
  const daAna = await ficarPronto(a)
  await esperando(a)
  await preparar(b)
  const daBia = await ficarPronto(b)
  await esperando(b)
  await b.reload()
  await expect(b.getByRole('banner').getByRole('button', { name: 'Dados' })).toBeVisible({ timeout: 40_000 })
  await expect(caixa(b).locator('.dv-caixa-aviso', { hasText: 'Esperando Nó' })).toBeVisible({ timeout: 20_000 })
  rede.cair()
  await a.waitForTimeout(1_000)
  await prontoPelaApi(caio, joint.id, 'c1')
  const queda = { Vento: daAna.total, Brasa: daBia.total, Nó: 21 }
  expect(await totais(naCaixa(b), 3)).toEqual(queda)
  await expect(caixa(b).getByRole('button', { name: 'Voltar ao teste' })).toHaveCount(0)
  await a.waitForTimeout(3_000)
  expect(await soltura(a), 'a rede caiu mesmo').toHaveLength(0)
  await foto(a, name, 'sem-rede')
  rede.voltar()
  await expect(naCaixa(a)).toHaveCount(3, { timeout: 40_000 })
  expect(await totais(naCaixa(a), 3)).toEqual(queda)
  await caixa(a).getByRole('button', { name: 'Voltar ao teste' }).click()
  await painelAberto(a)
  expect(await nasFichas(a)).toEqual(daAna.dice.map(d => d.value))
  // Fechada, a caixa não volta ao recarregar.
  await caixa(b).getByRole('button', { name: 'Fechar', exact: true }).click()
  await expect(caixa(b)).toHaveCount(0)
  await b.reload()
  await expect(b.getByRole('banner').getByRole('button', { name: 'Dados' })).toBeVisible({ timeout: 40_000 })
  await expect.poll(async () => (await soltura(b)).length, { timeout: 20_000 }).toBe(1)
  await b.waitForTimeout(800)
  await expect(caixa(b)).toHaveCount(0)
  rede.fechar()
})

test('outro caminho para o teste pronto, um chamado por cima do resultado e recarregar depois de duas quedas', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(240_000)
  const { id, mestre, jogadores } = await campanha(playwright, baseURL!, ['Vento', 'Brasa']), [ana, bia] = jogadores
  const a = await abrirFicha(browser, ana, name)
  const primeira = await chamarPelaApi(mestre, id, jogadores, 'percepcao')
  await preparar(a)
  const daAna = await ficarPronto(a)
  await esperando(a)
  await caixa(a).getByRole('button', { name: 'Fechar', exact: true }).click()
  await expect(caixa(a)).toHaveCount(0)
  // Pela lista de perícias da Jogar: o mesmo teste está travado, sem mostrar o que saiu.
  await a.getByRole('button', { name: /Percepção/ }).first().click()
  await painelAberto(a)
  await expect(botao(a, 'Pronto')).toBeDisabled()
  await expect(botao(a, 'Rolar')).toHaveCount(0)
  await expect(botao(a, 'Voltar a preparar')).toBeEnabled()
  expect((await nasFichas(a)).every(Number.isNaN)).toBe(true)
  await a.waitForTimeout(400)
  await foto(a, name, 'pronto-por-outro-caminho')
  await semRolar(a, name, 'painel travado')
  await prontoPelaApi(bia, primeira.id, 'b1')
  expect(await totais(naCaixa(a), 2)).toEqual({ Vento: daAna.total, Brasa: 21 })

  // O resultado continua aberto, e a faixa leva ao chamado novo.
  const segunda = await chamarPelaApi(mestre, id, jogadores, 'luta')
  await expect(faixa(a)).toContainText('O mestre chamou')
  await expect(caixa(a)).toBeVisible()
  await a.waitForTimeout(400)
  await foto(a, name, 'faixa-sobre-o-resultado')
  await semRolar(a, name, 'faixa sobre o resultado')
  for (const nome of ['Fechar', 'Voltar ao teste']) await caixa(a).getByRole('button', { name: nome, exact: true }).click({ trial: true })
  await faixa(a).getByRole('button', { name: 'Ver' }).click()
  await expect(caixa(a)).toHaveCount(0)
  await expect(chamado(a).getByText('Luta')).toBeVisible()
  await preparar(a)
  const outra = await ficarPronto(a)
  await prontoPelaApi(bia, segunda.id, 'b2')
  expect(await totais(naCaixa(a), 2)).toEqual({ Vento: outra.total, Brasa: 21 })
  await caixa(a).getByRole('button', { name: 'Fechar', exact: true }).click()
  await expect(caixa(a)).toHaveCount(0)
  await a.reload()
  await expect(a.getByRole('banner').getByRole('button', { name: 'Dados' })).toBeVisible({ timeout: 40_000 })
  await expect.poll(async () => (await soltura(a)).length, { timeout: 20_000 }).toBe(2)
  await a.waitForTimeout(1_000)
  await expect(caixa(a)).toHaveCount(0)
})

test('oito pessoas, em todas as larguras: nada transborda nem fica coberto', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(300_000)
  const { id, mestre, contaDoMestre, jogadores } = await campanha(playwright, baseURL!, ['Vento', 'Brasa', 'Maria Antônia das Neves Cavalcanti', 'Nó', 'Eco', 'Sal', 'Rua', 'Lua Cheia'])
  const mesa = await abrirMesa(browser, contaDoMestre, id, name), a = await abrirFicha(browser, jogadores[0], name)
  const larguras = name === 'celular' ? [[390, 844]] : [[1919, 909], [1366, 768], [1100, 800], [390, 844]]
  await mesa.getByRole('button', { name: 'Rolagem em conjunto', exact: true }).click()
  await mesa.waitForTimeout(600)
  await foto(mesa, name, 'mestre-chamar-8')
  await mesa.keyboard.press('Escape')
  for (const [largura, altura] of larguras) {
    for (const page of [mesa, a]) await page.setViewportSize({ width: largura, height: altura })
    const cabe = async (page: Page, onde: string) => {
      const { lado, baixo } = await sobra(page)
      expect.soft(lado, `${onde} em ${largura}`).toBeNull()
      if (largura === 1919) expect.soft(baixo, `${onde} em ${largura}`).toBeNull()
    }
    const joint = await chamarPelaApi(mestre, id, jogadores, null)
    await expect(chamado(a)).toBeVisible()
    await a.waitForTimeout(500)
    await foto(a, name, `chamado-8-${largura}`)
    await cabe(a, 'chamado')
    await chamado(a).getByRole('button', { name: 'Agora não' }).click()
    await expect(chamado(a)).toHaveCount(0)
    await a.waitForTimeout(400)
    await foto(a, name, `faixa-${largura}`)
    await cabe(a, 'faixa')
    await Promise.all(jogadores.slice(1).map((j, i) => i < 6 ? prontoPelaApi(j, joint.id, 'x' + largura) : null))
    await expect(mesa.locator('.mesa-do-mestre .dv-prontos li[data-pronto]')).toHaveCount(6)
    await mesa.waitForTimeout(300)
    await foto(mesa, name, `mestre-8-${largura}`)
    await cabe(mesa, 'mesa com chamado')
    await prontoPelaApi(jogadores[0], joint.id, 'x' + largura)
    await expect(caixa(a).locator('.dv-caixa-aviso', { hasText: 'Esperando Lua Cheia' })).toBeVisible({ timeout: 15_000 })
    await a.waitForTimeout(700)
    await foto(a, name, `espera-8-${largura}`)
    await cabe(a, 'espera')
    await prontoPelaApi(jogadores[7], joint.id, 'x' + largura, { set: 'astrolabio' })
    await Promise.all([
      totais(naCaixa(a), 8).then(() => a.waitForTimeout(1_200)).then(() => foto(a, name, `queda-8-${largura}`)),
      totais(daMesa(mesa), 8).then(() => foto(mesa, name, `mestre-queda-8-${largura}`)),
    ])
    await cabe(a, 'queda')
    await cabe(mesa, 'mesa com os dados')
    await cabem(naCaixa(a))
    await caixa(a).getByRole('button', { name: 'Fechar', exact: true }).click()
    await expect(caixa(a)).toHaveCount(0)
  }
})
