import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { expect, test, type Api } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit, type SheetJson } from './support/sheets'

/**
 * Aba Jogar, no computador (1919 × 909) e no celular (390 × 844). Só vale onde as telas novas aparecem.
 * Com `E2E_CAPTURAS=<pasta>`, guarda uma imagem de cada situação.
 */
test.beforeEach(async ({ page }, info) => {
  test.setTimeout(150_000)
  await page.setViewportSize(info.project.name === 'celular' ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  await page.goto('/personagens', { timeout: 60_000 })
  const titulo = page.getByRole('heading', { level: 1, name: 'Personagens', exact: true })
  await expect.poll(async () => new URL(page.url()).pathname === '/' || await titulo.count() > 0, { timeout: 30_000 }).toBe(true)
  test.skip(new URL(page.url()).pathname === '/', 'telas novas ainda não trocadas neste endereço')
})

const tecnica = (id: string, name: string, m: SheetJson = {}) => ({
  id, name, description: '', form: 'emanacao', effects: ['protecao'], time: 'padrao', range: 'curto', resolution: 'passive', complex: false, subtotal: 2, damage: '', ...m,
})
const carta = (id: string, name: string, suit: string, m: SheetJson = {}) =>
  ({ id, name, description: 'Texto da carta escrito pelo jogador.', suit, cost: 1, known: true, carried: true, ...m })
const arma = (id: string, name: string, m: SheetJson = {}) => ({
  id, name, description: '', kind: 'weapon', quantity: 1, spaces: 1, prepared: true, equipped: true, melee: true, damage: '1d6', damageType: 'Cortante', critical: '', range: '', proficiency: 'brancas', ...m,
})
const condicao = (id: string, name: string, m: SheetJson = {}) => ({ id, name, description: '', origin: '', target: 'percepcao', value: -2, duration: 'round', remaining: 2, ...m })

const fichaDaConjuracao = (page: Page) => page.locator('.dv-ficha')

/** O personagem da Tela A. */
const daTelaA = (): SheetJson => ({
  ...recruit('Nivaldo Epaminondas'),
  attributes: { forca: 2, destreza: 1, vigor: 3, cognicao: 1, brio: 2, ser: 1 }, overloadAttribute: 'forca',
  aspects: { combate: 1, defesa: 2, criacao: 0, introspeccao: 2, manipulacao: 0, adaptacao: 0 }, chosenAspects: [], adjustments: [],
  skills: [{ id: 'luta', source: 'combat', grade: 2 }, { id: 'resistencia', source: 'defense', grade: 2 },
    ...['reflexos', 'percepcao', 'determinacao', 'conjuracao', 'misticismo'].map(id => ({ id, source: 'aspect', grade: 1 })), { id: 'atletismo', source: 'free', grade: 1 }],
  abilities: [{ id: 'guardiao' }, { id: 'atualidade-marcial' }, { id: 'dominio-aprimorado' }],
  essence: { ...recruit().essence, effects: ['protecao', 'condicao', 'dano'], suits: ['ataque', 'controle', 'efeitos', 'utilidade'], primaryEffect: 'Proteção' },
  items: [arma('machadinha', 'Machadinha')],
  manifestations: [
    tecnica('absorver', 'Absorver', { description: 'Puxa para si o que atinge um aliado próximo.', range: 'pessoal' }),
    tecnica('peso', 'Peso morto', { description: 'O ar em volta do alvo fica pesado e lento.', subtotal: 3, effects: ['condicao'], resolution: 'direct', damage: '1d6' }),
    tecnica('bocejo', 'Bocejo', { description: 'Uma onda de desinteresse passa pela sala.', time: 'completa', range: 'medio', subtotal: 1, effects: ['condicao'] }),
  ],
  cards: [],
})
const MAO = [carta('c1', 'Superação', 'ataque'), carta('c2', 'Intensificar', 'ataque'), carta('c3', 'Erosão', 'efeitos'), carta('c4', 'Aceleração', 'utilidade')]

/** O máximo de perícias do nível 1 (Cognição 3) e as habilidades de texto mais longo. */
const folhaCheia = (): SheetJson => {
  const s = daTelaA()
  return {
    ...s, attributes: { forca: 2, destreza: 1, vigor: 2, cognicao: 3, brio: 1, ser: 1 }, aspects: { ...s.aspects, combate: 2, defesa: 2, introspeccao: 1 },
    skills: [...s.skills, { id: 'medicina', source: 'free', grade: 1 }, { id: 'tatica', source: 'free', grade: 1 }],
    abilities: [{ id: 'golpe-poderoso' }, { id: 'inabalavel' }, { id: 'atualidade-marcial' }],
  }
}
/** Muito de tudo, com nomes longos. */
const cheia = (): SheetJson => ({
  name: 'Maximiliana Vasconcelos de Albuquerque', squad: 'Contenção e Resgate Avançado', rank: 'Primeiro-tenente', overload: 5, pv: 3,
  items: [arma('a1', 'Fuzil de precisão adaptado', { damage: '3d12', damageType: 'Perfurante', melee: false, proficiency: 'fogo', critical: '18' }), arma('a2', 'Machadinha'),
    arma('a3', 'Espada longa cerimonial', { damage: '1d10' }), arma('a4', 'Faca'), arma('a5', 'Corrente', { damage: 'a definir' })],
  manifestations: ['Desmaterialização progressiva do corredor', 'Absorver', 'Peso morto', 'Bocejo', 'Eco', 'Muralha', 'Véu', 'Queda lenta', 'Contrapeso', 'Silêncio']
    .map((nome, i) => tecnica('t' + i, nome, { subtotal: i === 4 ? null : 1 + i, description: 'Todo objeto sólido entre o conjurador e a parede do fundo perde o peso, depois a cor e por último a forma.', damage: i ? '' : '12d12 + 24', range: 'extremo' })),
  cards: ['Superação', 'Intensificar', 'Erosão', 'Aceleração', 'Controle', 'Eco', 'Fortificação corporal', 'Desmaterialização', 'Ruptura']
    .map((nome, i) => carta('m' + i, nome, ['ataque', 'controle', 'efeitos', 'utilidade'][i % 4], { cost: i === 2 ? null : 1 + i })),
  conditions: [condicao('k1', 'Tonto'), condicao('k2', 'Vulnerabilidade prolongada', { duration: 'manual', remaining: 0, target: '', value: 0, description: 'Sofre mais dano enquanto estiver caído.' }),
    condicao('k3', 'Lento', { target: 'movement', remaining: 1 }), condicao('k4', 'Abalado', { duration: 'scene', remaining: 1 })],
})

async function preparar(page: Page, api: Api, mudanca: SheetJson = { cards: MAO, conditions: [condicao('tonto', 'Tonto')] }, folha = daTelaA()) {
  let ficha = await api.ready(folha)
  if (Object.keys(mudanca).length) ficha = await api.act(ficha, mudanca, 'Preparo')
  await page.goto(`/ficha/${ficha.id}?aba=jogar`, { timeout: 60_000 })
  await expect(page.locator('.jogar')).toBeVisible({ timeout: 60_000 })
  await expect(page.locator('.jogar-ritual canvas')).toBeVisible({ timeout: 60_000 })
  await expect(page.locator('.jogar-ritual svg')).toHaveCount(0)
  return ficha
}
const painel = (page: Page) => page.locator('dialog.dv-rolagem[open]')
const botao = (page: Page, nome: string | RegExp) => painel(page).getByRole('button', { name: nome, exact: typeof nome === 'string' })
const janela = (page: Page) => page.locator('dialog.dv-janela[open]')

async function medir(page: Page, projeto: string, nome: string) {
  await page.waitForTimeout(500)
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `${nome}-${projeto}.png`), fullPage: projeto === 'celular' && !await page.locator('dialog[open]').count() })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, nome + ': rolagem lateral').toBeNull()
  if (projeto === 'celular') return
  expect.soft(baixo, nome + ': rolagem vertical').toBeNull()
  // O que rola por dentro ou passa da moldura também esconde alguma coisa.
  expect.soft(await page.evaluate(() => {
    const nomes: string[] = [], mesa = document.querySelector('.conta-mesa')!.getBoundingClientRect()
    for (const e of document.querySelectorAll('.jogar *')) {
      const c = e.getBoundingClientRect(), estilo = getComputedStyle(e)
      if (c.width <= 1 || c.height <= 1 || e.closest('.dv-moldura, svg, .dv-oculto, dialog')) continue
      if (c.bottom > mesa.bottom + 1 && !e.closest('.dv-gaveta, .dv-atributo-bandeja')) nomes.push('passa da moldura: ' + e.className)
      if (/auto|scroll/.test(estilo.overflowY) && e.scrollHeight > e.clientHeight + 1 && !e.matches('.dv-carta-texto')) nomes.push(`rola por dentro: ${e.className} ${e.scrollHeight} em ${e.clientHeight}`)
    }
    const blocos = ['.jogar-tecnicas', '.jogar-meio', '.jogar-conjurar'].map(b => document.querySelector(b)!)
    for (const b of blocos) for (const f of b.querySelectorAll('li, .dv-vaga, .dv-ficha, .dv-botao')) {
      if (f.closest('dialog') || f.closest('.dv-mao')) continue
      const c = f.getBoundingClientRect(), d = b.getBoundingClientRect()
      if (c.bottom > d.bottom + 2) nomes.push(`passa de ${b.className}: ${f.className || f.tagName} ${Math.round(c.bottom - d.bottom)}`)
    }
    return [...new Set(nomes)]
  }), nome).toEqual([])
}

test('a tela do dono: composição da Tela A', async ({ page, api }, info) => {
  await preparar(page, api)
  await medir(page, info.project.name, 'tela-a')
})
test('ficha completa, com nomes longos', async ({ page, api }, info) => {
  await preparar(page, api, cheia(), folhaCheia())
  await medir(page, info.project.name, 'cheia')
})
test('ficha quase vazia', async ({ page, api }, info) => {
  await preparar(page, api, { items: [], manifestations: [], cards: [], conditions: [] })
  await medir(page, info.project.name, 'vazia')
})

const parar = (page: Page) => expect(painel(page).locator('.dv-rolagem-corpo[data-rolando]')).toHaveCount(0, { timeout: 25_000 })
/** O painel aberto, com a bandeja 3D e não a plana. É a única cena 3D na página. */
async function bandeja(page: Page) {
  await expect(painel(page)).toHaveAttribute('data-fase', 'dentro')
  await expect(painel(page).locator('.dv-rolagem-bandeja canvas')).toBeVisible({ timeout: 40_000 })
  await expect(painel(page).locator('.dv-rolagem-bandeja svg')).toHaveCount(0)
  await expect(page.locator('canvas')).toHaveCount(1)
}
async function fechar(page: Page) {
  await page.keyboard.press('Escape')
  await expect(painel(page)).toHaveCount(0)
}
/** No toque, a primeira batida abre a gaveta da perícia e a segunda escolhe. */
async function pericia(page: Page, nome: RegExp, toque: boolean) {
  const peca = page.locator('.jogar-testar .dv-pericia').and(page.getByRole('button', { name: nome }))
  if (toque) { await peca.tap({ position: { x: 60, y: 12 } }); if (!await painel(page).count()) await peca.tap({ position: { x: 60, y: 12 } }) } else await peca.click()
}
const folha = async (api: Api, id: string) => (await api.get(id)).sheet
const acoes = async (api: Api, id: string) => (await api.history(id)).map(a => a.action)
const soma = (page: Page) => painel(page).locator('.dv-rolagem-face b').allTextContents().then(v => v.map(Number))

test('cada rolagem da tela abre o painel com os dados 3D', async ({ page, api }, info) => {
  const toque = info.project.name === 'celular'
  await preparar(page, api)
  const casos: [string, () => Promise<unknown>][] = [
    ['Luta', () => pericia(page, /^Luta/, toque)],
    ['Atacar desarmado', () => page.getByRole('button', { name: /^Desarmado/ }).click()],
    ['Atacar com Machadinha', () => page.getByRole('button', { name: /^Machadinha/ }).click()],
    ['Esquivar', () => page.getByRole('button', { name: /^Esquivar/ }).click()],
    ['Bloquear', () => page.getByRole('button', { name: /^Bloquear/ }).click()],
    ['Guardião', () => page.getByRole('button', { name: 'Usar Guardião' }).click()],
    ['Conjurar Absorver', () => page.getByRole('button', { name: 'Rolar Conjuração' }).click()],
    ['Conjurar Absorver', () => page.getByRole('button', { name: 'Rolar Absorver' }).click()],
    ['Rolagem livre', () => page.getByRole('banner').getByRole('button', { name: 'Dados' }).click()],
  ]
  for (const [titulo, clicar] of casos) {
    await clicar()
    await expect(painel(page).getByRole('heading', { level: 2, name: titulo, exact: true })).toBeVisible()
    await bandeja(page)
    await fechar(page)
  }
  await expect(page.locator('.jogar-ritual canvas')).toBeVisible({ timeout: 40_000 })
  await expect(page.locator('canvas')).toHaveCount(1)

  // Dados na mesa: a peça fica escura e traz os mesmos de volta. O resultado não aparece fora do painel.
  await pericia(page, /^Luta/, toque)
  await bandeja(page)
  await botao(page, 'Rolar').click()
  await parar(page)
  const saiu = await soma(page)
  await fechar(page)
  const luta = page.locator('.jogar-testar .dv-pericia').first()
  await expect(luta).toHaveAttribute('aria-pressed', 'true')
  await expect(luta).not.toHaveAccessibleName(/resultado/)
  await pericia(page, /^Luta/, toque)
  expect(await soma(page)).toEqual(saiu)
})

test('dano depois do acerto: Ataque Poderoso e bônus somados, sem cobrar nada', async ({ page, api }, info) => {
  const f = daTelaA()
  f.aspects = { ...f.aspects, combate: 2, introspeccao: 1 }
  f.abilities = [{ id: 'golpe-poderoso' }, { id: 'atualidade-marcial' }, { id: 'guardiao' }]
  const ficha = await preparar(page, api, { items: [arma('machadinha', 'Machadinha', { critical: '19/x2' }), arma('b', 'Corrente', { damage: 'a definir' })] }, f)
  if (info.project.name !== 'celular') await page.getByRole('button', { name: /^Mais ataques/ }).click()
  else await page.getByRole('button', { name: /^Mais ataques/ }).tap()
  await janela(page).getByRole('button', { name: /^Machadinha/ }).click()
  await bandeja(page)
  await painel(page).getByRole('radio', { name: '2 PE' }).check({ force: true })
  await painel(page).getByRole('textbox', { name: 'Defesa do alvo' }).fill('2')
  await expect(botao(page, 'Rolar dano')).toHaveCount(0)
  await botao(page, 'Rolar').click()
  await parar(page)
  await expect(painel(page).locator('.dv-rolagem-placa')).toContainText('Acertou')
  await botao(page, 'Confirmar ataque').dblclick()
  await expect(painel(page).getByRole('heading', { name: 'Dano: Machadinha' })).toBeVisible()
  await expect.poll(async () => (await folha(api, ficha.id)).pe).toBe(ficha.sheet.pe - 2)
  expect(await soma(page), 'o segundo toque não rola o dano').toEqual([])
  await expect(painel(page).getByText('2d6 + 2')).toBeVisible()
  await expect(painel(page).getByText(/19\/x2\. O livro não traz a conta/)).toBeVisible()
  await medir(page, info.project.name, 'dano-antes')
  await page.waitForTimeout(450)
  await botao(page, 'Rolar dano').click()
  await parar(page)
  await bandeja(page)
  const dados = await soma(page)
  expect(dados).toHaveLength(2)
  await expect(painel(page).locator('.dv-rolagem-placa strong')).toHaveText(String(dados[0] + dados[1] + 2))
  await medir(page, info.project.name, 'dano')
  // Fechar sem querer não perde o dano.
  await fechar(page)
  await page.getByRole('button', { name: /^Mais ataques/ }).click()
  await janela(page).getByRole('button', { name: /^Machadinha/ }).click()
  await bandeja(page)
  expect(await soma(page)).toEqual(dados)
  await botao(page, 'Concluir').click()
  await expect(painel(page)).toHaveCount(0)
  expect((await folha(api, ficha.id)).pe).toBe(ficha.sheet.pe - 2)
  expect((await acoes(api, ficha.id)).filter(a => a.startsWith('Dano')), 'o dano não entra no histórico').toEqual([])

  // Texto que não é conta de dados: só aparece escrito, e o ataque termina na confirmação.
  await page.getByRole('button', { name: /^Mais ataques/ }).click()
  await janela(page).getByRole('button', { name: /^Corrente/ }).click()
  await botao(page, 'Rolar').click()
  await parar(page)
  await expect(painel(page).locator('.dv-rolagem-placa')).toContainText('a definir +2 cortante. Combine com o mestre')
  await botao(page, 'Confirmar ataque').click()
  await expect(painel(page)).toHaveCount(0)
})

test('errar não leva ao dano', async ({ page, api }) => {
  await preparar(page, api)
  await page.getByRole('button', { name: /^Machadinha/ }).click()
  await painel(page).getByRole('textbox', { name: 'Defesa do alvo' }).fill('99')
  await botao(page, 'Rolar').click()
  await parar(page)
  await botao(page, 'Confirmar ataque').click()
  await expect(painel(page)).toHaveCount(0)
})

test('conjurar pela tela: cartas no custo, dano em dados e o carimbo; desfazer limpa', async ({ page, api }, info) => {
  const ficha = await preparar(page, api)
  await page.getByRole('button', { name: /^Peso morto/ }).click()
  await page.getByRole('button', { name: /^Erosão/ }).click({ position: { x: 14, y: 60 } })
  await expect(fichaDaConjuracao(page)).toContainText('4 PE')
  await medir(page, info.project.name, 'com-carta')
  await fichaDaConjuracao(page).getByRole('button', { name: 'Rolar Conjuração' }).click()
  await bandeja(page)
  await expect(painel(page).getByRole('button', { name: /Erosão/ })).toHaveAttribute('aria-pressed', 'true')
  await botao(page, 'Rolar').click()
  await parar(page)
  await botao(page, 'Conjurar').click()
  await expect(painel(page).getByRole('heading', { name: 'Dano: Peso morto' })).toBeVisible()
  await page.waitForTimeout(450)
  await botao(page, 'Rolar dano').click()
  await parar(page)
  expect(await soma(page)).toHaveLength(1)
  await botao(page, 'Concluir').click()
  await expect(painel(page)).toHaveCount(0)
  await expect.poll(async () => (await folha(api, ficha.id)).pe).toBe(ficha.sheet.pe - 4)
  await expect(page.locator('.jogar-conjurar .dv-carimbo')).toBeVisible()
  await expect(page.locator('.jogar-ritual canvas')).toBeVisible({ timeout: 40_000 })
  await medir(page, info.project.name, 'conjurada')
  await page.getByRole('button', { name: 'Desfazer' }).click()
  await janela(page).getByRole('button', { name: 'Desfazer' }).click()
  await expect.poll(async () => (await folha(api, ficha.id)).pe).toBe(ficha.sheet.pe)
  await expect(page.locator('.jogar-conjurar .dv-carimbo')).toHaveCount(0)
})

test('recursos: vários toques viram uma ação, e desfazer traz de volta', async ({ page, api }) => {
  const ficha = await preparar(page, api)
  const tecla = (nome: string) => page.locator('.jogar-coluna').getByRole('button', { name: nome, exact: true })
  for (let i = 0; i < 3; i++) await tecla('Diminuir PV').click()
  await expect(page.locator('.dv-medidor[data-tipo=pv] .dv-medidor-valor')).toHaveText(String(ficha.sheet.pv - 3))
  await expect.poll(async () => (await folha(api, ficha.id)).pv).toBe(ficha.sheet.pv - 3)
  await tecla('Diminuir PE').click()
  await expect.poll(async () => (await folha(api, ficha.id)).pe).toBe(ficha.sheet.pe - 1)
  for (let i = 0; i < 3; i++) await tecla('Aumentar Sobrecarga').click()
  await expect.poll(async () => (await folha(api, ficha.id)).overload).toBe(3)
  expect((await acoes(api, ficha.id)).slice(0, 3)).toEqual(['Sobrecarga +3', 'PE −1', 'PV −3'])
  await expect(page.locator('.dv-rasgo')).toHaveText('+1')
  await expect(tecla('Diminuir PV')).toBeEnabled()
  for (const [campo, valor] of [['overload', 0], ['pe', ficha.sheet.pe], ['pv', ficha.sheet.pv]] as const) {
    await page.getByRole('button', { name: 'Desfazer' }).click()
    await janela(page).getByRole('button', { name: 'Desfazer' }).click()
    await expect.poll(async () => (await folha(api, ficha.id))[campo]).toBe(valor)
    await expect(janela(page)).toHaveCount(0)
  }
})

test('trocar de aba logo depois de mudar um recurso não perde a mudança', async ({ page, api }) => {
  const ficha = await preparar(page, api)
  await page.getByRole('button', { name: 'Diminuir PV', exact: true }).click()
  await page.getByRole('navigation', { name: 'Abas da ficha' }).getByRole('button', { name: 'Perfil' }).click()
  await expect.poll(async () => (await folha(api, ficha.id)).pv).toBe(ficha.sheet.pv - 1)
})

test('rodada e condições: criar, editar, passar o tempo e desfazer', async ({ page, api }, info) => {
  const ficha = await preparar(page, api, {})
  await page.getByRole('button', { name: 'Condição', exact: true }).click()
  await janela(page).getByLabel('Nome').fill('Tonto')
  await janela(page).getByRole('button', { name: /O que ela muda/ }).click()
  await janela(page).last().getByText('Percepção', { exact: true }).click()
  await janela(page).last().getByRole('button', { name: 'Escolher', exact: true }).click()
  await expect(janela(page)).toHaveCount(1)
  await janela(page).getByLabel('Quanto', { exact: true }).fill('-2')
  await janela(page).getByLabel('Quantas rodadas').fill('2')
  await medir(page, info.project.name, 'condicao')
  await janela(page).getByRole('button', { name: 'Adicionar' }).click()
  await expect(page.locator('.jogar .dv-condicao')).toContainText('Percepção −2')
  await expect.poll(async () => (await folha(api, ficha.id)).conditions[0]).toMatchObject({ name: 'Tonto', target: 'percepcao', value: -2, duration: 'round', remaining: 2 })

  await page.getByRole('button', { name: 'Editar', exact: true }).click()
  await janela(page).getByRole('button', { name: 'Editar Tonto' }).click()
  await janela(page).getByLabel('Quantas rodadas').fill('1')
  await janela(page).getByRole('button', { name: 'Salvar' }).click()
  await medir(page, info.project.name, 'condicoes')
  await janela(page).getByRole('button', { name: 'Fechar' }).click()
  await expect(janela(page)).toHaveCount(0)

  // Dois toques seguidos: a segunda rodada espera a primeira ser gravada.
  await page.getByRole('button', { name: 'Nova rodada' }).click()
  await page.getByRole('button', { name: 'Nova rodada' }).click()
  await expect.poll(async () => (await folha(api, ficha.id)).round).toBe(3)
  await expect(page.locator('.jogar .dv-condicao')).toHaveCount(0)
  await page.getByRole('button', { name: 'Nova cena' }).click()
  await expect.poll(async () => (await acoes(api, ficha.id))[0]).toBe('Nova cena')
  for (const rodada of [3, 2, 1]) {
    await page.getByRole('button', { name: 'Desfazer' }).click()
    await janela(page).getByRole('button', { name: 'Desfazer' }).click()
    await expect.poll(async () => (await folha(api, ficha.id)).round).toBe(rodada)
    await expect(janela(page)).toHaveCount(0)
  }
  await expect(page.locator('.jogar .dv-condicao')).toContainText('1 rodada')
  await page.getByRole('button', { name: 'Remover Tonto' }).click()
  await expect.poll(async () => (await folha(api, ficha.id)).conditions).toEqual([])
})

test('conjurar sem rolar: cobra o custo do resultado marcado, sem abrir o painel', async ({ page, api }) => {
  const ficha = await preparar(page, api)
  const { height } = (await page.locator('.dv-ficha-acao').boundingBox())!
  expect(height).toBeGreaterThanOrEqual(40)
  await fichaDaConjuracao(page).getByRole('button', { name: 'Conjurar sem rolar' }).click()
  await expect(painel(page)).toHaveCount(0)
  await expect.poll(async () => (await folha(api, ficha.id)).pe).toBe(ficha.sheet.pe - 2)
  expect((await api.history(ficha.id))[0].action).toBe('Conjurar Absorver · Sucesso · −2 PE')
  await expect(fichaDaConjuracao(page)).toContainText('Conjurou')
})

test('custo "?" não se usa; carta acima do limite se usa', async ({ page, api }) => {
  await preparar(page, api, {
    manifestations: [tecnica('sem', 'Incompleta', { subtotal: null }), tecnica('com', 'Pronta')],
    cards: [...MAO, carta('c5', 'Eco', 'ataque'), carta('c6', 'Vazia', 'controle', { cost: null })],
  })
  const incompleta = page.getByRole('button', { name: /^Incompleta/ })
  await expect(incompleta).toHaveAttribute('aria-disabled', 'true')
  await incompleta.click({ force: true })
  await expect(fichaDaConjuracao(page)).toContainText('Técnica 22 PE')
  await page.getByRole('button', { name: /^Vazia/ }).click({ force: true })
  await expect(fichaDaConjuracao(page)).toContainText('Técnica 22 PE')
  await page.getByRole('button', { name: /^Eco/ }).click({ position: { x: 14, y: 40 } })
  await expect(fichaDaConjuracao(page)).toContainText('Técnica 23 PE')
})

test('Forçar Limites: a rerrolagem a mais vale uma vez por rodada', async ({ page, api }, info) => {
  const f = daTelaA()
  f.aspects = { ...f.aspects, combate: 1, defesa: 2, introspeccao: 0, adaptacao: 2 }
  f.skills = f.skills.map((p: SheetJson) => ({ ...p, id: ({ conjuracao: 'medicina', misticismo: 'sobrevivencia' } as SheetJson)[p.id] ?? p.id }))
  f.abilities = [{ id: 'forcar-limites' }, { id: 'guardiao' }, { id: 'atualidade-marcial' }]
  const ficha = await preparar(page, api, {}, f)
  const rerrolar = botao(page, /^Rerrolar o d4, Força/), luta = () => pericia(page, /^Luta/, info.project.name === 'celular')
  await luta()
  await botao(page, 'Rolar').click(); await parar(page)
  await rerrolar.click(); await parar(page)
  await rerrolar.click(); await parar(page)
  await expect(rerrolar).toHaveCount(0)
  await botao(page, 'Confirmar').click()
  await expect.poll(async () => (await folha(api, ficha.id)).overload).toBe(2)
  await expect(painel(page)).toHaveCount(0)
  // Na mesma rodada, sobra só a rerrolagem comum.
  await luta()
  await botao(page, 'Rolar').click(); await parar(page)
  await rerrolar.click(); await parar(page)
  await expect(rerrolar).toHaveCount(0)
  await botao(page, 'Descartar').click()
  await fechar(page)
  await page.getByRole('button', { name: 'Nova rodada' }).click()
  await expect.poll(async () => (await folha(api, ficha.id)).round).toBe(2)
  await luta()
  await botao(page, 'Rolar').click(); await parar(page)
  await rerrolar.click(); await parar(page)
  await expect(rerrolar).toBeVisible()
})

test('buscar e ver todas as perícias', async ({ page, api }, info) => {
  await preparar(page, api)
  await page.getByRole('searchbox', { name: 'Buscar perícia' }).fill('medi')
  await expect(page.locator('.jogar-testar .dv-pericia')).toHaveCount(1)
  await page.getByRole('searchbox', { name: 'Buscar perícia' }).fill('a')
  await medir(page, info.project.name, 'busca')
  await page.getByRole('button', { name: 'Ver todas' }).click()
  await medir(page, info.project.name, 'todas')
  const medicina = janela(page).getByRole('button', { name: /^Medicina/ })
  if (info.project.name === 'celular') { await medicina.tap(); if (!await painel(page).count()) await medicina.tap() } else await medicina.click()
  await expect(painel(page).getByRole('heading', { name: 'Medicina', exact: true })).toBeVisible()
  await bandeja(page)
})
