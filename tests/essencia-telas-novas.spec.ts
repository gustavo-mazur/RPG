import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { alerts, expect, test, type Api, type Ficha } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit, type SheetJson } from './support/sheets'

/**
 * A aba Essência nova, no computador (1919 × 909) e no celular (390 × 844).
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
const popup = (page: Page, nome: string) => page.getByRole('dialog', { name: nome })
const botao = (page: Page, nome: string) => page.getByRole('button', { name: nome, exact: true })
const identidade = (page: Page) => page.getByRole('region', { name: 'Identidade da Essência' })
const escolhida = (page: Page) => page.getByRole('group', { name: /^Escolhida:/ })
const placar = (page: Page, texto: string) => page.locator('.dv-baralho-placar').filter({ hasText: texto })

const tecnica = (id: string, name: string, mais: SheetJson = {}): SheetJson => ({
  id, name, description: '', form: 'emanacao', effects: ['dano'], time: 'padrao', range: 'curto', resolution: 'direct',
  complex: false, subtotal: 2, damage: '', ...mais,
})
const carta = (id: string, name: string, suit: string, mais: SheetJson = {}): SheetJson =>
  ({ id, name, description: 'Texto da carta escrito pelo jogador.', suit, cost: 1, known: true, carried: true, ...mais })

/** Domínio Aprimorado: conhece sete efeitos. */
const comDominio = (): SheetJson => ({
  ...recruit(LONGO),
  attributes: { forca: 2, destreza: 1, vigor: 3, cognicao: 1, brio: 2, ser: 1 }, overloadAttribute: 'forca',
  aspects: { combate: 1, defesa: 2, criacao: 0, introspeccao: 2, manipulacao: 0, adaptacao: 0 }, chosenAspects: [], adjustments: [],
  skills: [{ id: 'luta', source: 'combat', grade: 2 }, { id: 'resistencia', source: 'defense', grade: 2 },
    ...['reflexos', 'percepcao', 'determinacao', 'conjuracao', 'misticismo'].map(id => ({ id, source: 'aspect', grade: 1 })), { id: 'atletismo', source: 'free', grade: 1 }],
  abilities: [{ id: 'guardiao' }, { id: 'atualidade-marcial' }, { id: 'dominio-aprimorado' }],
})
const pronta = async (api: Api, folha: SheetJson, mudanca: SheetJson) => api.act(await api.ready(folha), mudanca, 'Preparo')

/** O máximo do nível 1, com nomes longos: cinco formas, sete efeitos, nove manifestações e nove cartas. */
const cheia = (): SheetJson => ({
  essence: {
    concept: 'Desinteresse absoluto e irrevogável', primaryForm: 'Bocejos longos e contagiantes', primaryEffect: 'Proteção contra insistência',
    description: 'Tudo que chega perto perde a força, como se não valesse o esforço. '.repeat(12),
    forms: ['emanacao', 'fortificacao-revestimento', 'conjuracao', 'manipulacao', 'transformacao'],
    effects: ['dano', 'recuperacao', 'protecao', 'condicao', 'movimentacao', 'percepcao', 'fortificacao'],
    suits: ['ataque', 'controle', 'efeitos', 'utilidade'],
  },
  manifestations: [
    tecnica('t1', 'Absorver o impacto do desinteresse', { description: 'Puxa para si o que atinge um aliado próximo e devolve em silêncio, sem que ninguém perceba.', damage: '2d6', time: 'duas-rodadas', range: 'extremo', subtotal: null }),
    ...['Peso morto', 'Bocejo', 'Muralha de indiferença', 'Eco', 'Fadiga', 'Véu', 'Sono profundo', 'Queda'].map((n, i) => tecnica('t' + (i + 2), n)),
  ],
  cards: [
    carta('c1', 'Superação', 'ataque'), carta('c2', 'Intensificar', 'ataque'), carta('c3', 'Rajada interminável', 'ataque'), carta('c4', 'Corte', 'ataque'),
    carta('c5', 'Erosão', 'efeitos'), carta('c6', 'Aceleração', 'utilidade', { cost: null }), carta('c7', 'Prender', 'controle'), carta('c8', 'Soltar', 'controle', { carried: false }),
    carta('c9', 'Perdida', ''),
  ],
})

async function abrir(page: Page, id: string) {
  await page.goto(`/ficha/${id}?aba=essencia`, { timeout: 60_000 })
  await expect(titulo(page, 'Essência')).toBeVisible({ timeout: 40_000 })
}

/** Nada passa da janela; no computador nada rola, e as partes não se cobrem nem passam da caixa delas. */
async function medir(page: Page, projeto: string, nome: string) {
  await page.waitForLoadState('networkidle')
  await page.mouse.move(0, 0)
  // As peças assentam antes da foto.
  await page.waitForTimeout(1100)
  const comPopup = await page.locator('dialog[open]').count() > 0, celular = projeto === 'celular'
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `${nome}-${projeto}.png`), fullPage: celular && !comPopup })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, nome + ': rolagem lateral').toBeNull()
  if (!celular) expect.soft(baixo, nome + ': rolagem vertical').toBeNull()
  const defeitos = await page.evaluate(({ comPopup, celular }) => {
    const nomeDe = (e: Element) => (e.getAttribute('class') ?? '') + ' “' + (e.textContent ?? '').trim().slice(0, 40) + '”'
    const visiveis = (seletor: string) => [...document.querySelectorAll(seletor)].filter(e => e.getBoundingClientRect().width > 1)
    const achados: string[] = []
    for (const e of visiveis(comPopup ? 'dialog[open] *' : '.conta-topo > *, .essencia > *, .essencia-tecnicas *, .essencia-descricao *')) {
      const c = e.getBoundingClientRect()
      if (c.height > 1 && (c.left < -1 || c.right > innerWidth + 1)) achados.push('fora da janela: ' + nomeDe(e))
    }
    if (comPopup) return achados.slice(0, 6)
    const area = document.querySelector('.conta-area')!.getBoundingClientRect()
    const partes = visiveis('.dv-roleta, .essencia-descricao, .dv-cartuchos-estojo, .essencia-tecnicas .dv-painel, .dv-baralho')
    for (const [i, a] of partes.entries()) {
      const p = a.getBoundingClientRect()
      if (!celular && p.bottom > area.bottom + 2) achados.push(`passa ${Math.round(p.bottom - area.bottom)} px da área: ` + nomeDe(a))
      for (const b of partes.slice(i + 1)) {
        const q = b.getBoundingClientRect()
        const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
        if (x > 2 && y > 2) achados.push(`sobrepostas em ${Math.round(x)} × ${Math.round(y)}: ${nomeDe(a)} / ${nomeDe(b)}`)
      }
    }
    for (const [caixa, dentro] of [['.dv-cartuchos-estojo', '.dv-cartuchos-cartucho'], ['.essencia-tecnicas .dv-painel', '.essencia-lista, .essencia-lista .dv-manifestacao, .essencia-acoes > *, .essencia-nada']]) {
      const c = document.querySelector(caixa)!.getBoundingClientRect()
      for (const e of visiveis(dentro)) {
        const d = e.getBoundingClientRect()
        if (d.bottom > c.bottom - 6 || d.right > c.right - 6) achados.push(`passa da caixa (${Math.round(d.bottom - c.bottom)}): ` + nomeDe(e))
      }
    }
    return achados.slice(0, 8)
  }, { comPopup, celular })
  expect.soft(defeitos, nome).toEqual([])
}
const gravada = async (api: Api, ficha: Ficha) => (await api.get(ficha.id)).sheet

test('leitura: cabe tudo, com dados cheios, normais e vazios', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await pronta(api, comDominio(), cheia())
  await abrir(page, ficha.id)
  await expect(identidade(page).getByRole('heading', { name: 'Desinteresse absoluto' })).toBeVisible()
  await expect(page.locator('.conta-resumo').filter({ hasText: 'Efeitos 7 de 7' })).toBeVisible()
  await expect(escolhida(page).getByRole('button', { name: 'Conjurar', exact: true })).toBeDisabled()
  await medir(page, projeto, 'cheia')
  await botao(page, 'Ver todas (9)').click()
  await medir(page, projeto, 'todas')
  await popup(page, 'Manifestações').getByRole('button', { name: /^Queda/ }).click()
  await expect(page.getByRole('group', { name: 'Escolhida: Queda' })).toBeVisible()

  const comum = await api.ready(recruit('Nivaldo Epaminondas'))
  await abrir(page, comum.id)
  await medir(page, projeto, 'comum')
  const vazia = await pronta(api, recruit('Vazia'), { manifestations: [], cards: [], essence: { ...recruit().essence, forms: [], effects: [], suits: [], description: '' } })
  await abrir(page, vazia.id)
  await expect(botao(page, 'Nova manifestação')).toBeDisabled()
  await medir(page, projeto, 'vazia')
})

test('identidade, formas e efeitos: editar grava, e o limite fecha as vagas', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await api.ready(recruit('Nivaldo'))
  await abrir(page, ficha.id)
  await botao(page, 'Editar Essência').click()
  const janela = popup(page, 'Editar Essência')
  await janela.getByLabel('Elemento ou conceito').fill('Vibração')
  await janela.getByLabel('Forma primária').fill('Ondas')
  await janela.getByLabel('Efeito primário').fill('Proteção')
  await janela.getByLabel('Descrição').fill('Treme tudo.')
  await medir(page, projeto, 'editar')
  await janela.getByRole('button', { name: 'Fechar' }).click()
  await expect(identidade(page).getByRole('heading', { name: 'Vibração' })).toBeVisible()
  await expect.poll(async () => (await gravada(api, ficha)).essence).toMatchObject({ concept: 'Vibração', primaryForm: 'Ondas', primaryEffect: 'Proteção', description: 'Treme tudo.' })

  const estojo = page.getByRole('region', { name: 'Formas e efeitos' })
  await estojo.getByRole('button', { name: 'Adicionar forma' }).click()
  await medir(page, projeto, 'nova-forma')
  await popup(page, 'Nova forma').getByText('Conjuração', { exact: true }).click()
  await popup(page, 'Nova forma').getByRole('button', { name: 'Escolher' }).click()
  await expect(estojo.getByRole('button', { name: 'Conjuração, forma' })).toBeVisible()
  for (const nome of ['Recuperação', 'Proteção', 'Condição', 'Movimentação']) {
    await estojo.getByRole('button', { name: 'Adicionar efeito' }).first().click()
    await popup(page, 'Novo efeito').getByText(nome, { exact: true }).click()
    await popup(page, 'Novo efeito').getByRole('button', { name: 'Escolher' }).click()
    await expect(popup(page, 'Novo efeito')).toBeHidden()
  }
  await expect(estojo.getByRole('button', { name: 'Adicionar efeito' })).toHaveCount(0)
  await estojo.getByRole('button', { name: 'Dano, efeito' }).click()
  await expect(popup(page, 'Dano')).toContainText('Em uso: Vendaval')
  await medir(page, projeto, 'sobre')
  await popup(page, 'Dano').getByRole('button', { name: 'Tirar efeito' }).click()
  await expect.poll(async () => (await gravada(api, ficha)).essence).toMatchObject({ forms: ['emanacao', 'conjuracao'], effects: ['recuperacao', 'protecao', 'condicao', 'movimentacao'] })
})

test('cartas e naipes: criar, editar, levar, guardar e excluir; o limite só avisa', async ({ page, api }) => {
  // Introspecção 1: conhece 1, leva 2.
  const ficha = await pronta(api, recruit('Nivaldo'), { cards: [...recruit().cards, carta('solta', 'Solta', '')] })
  await abrir(page, ficha.id)
  await botao(page, 'Dominar Controle').click()
  await botao(page, 'Nova carta de Controle').click()
  const editor = popup(page, 'Editar carta')
  await expect(editor).toContainText('Sem custo')
  await editor.getByLabel('Nome').fill('Prender')
  await editor.getByLabel('Texto da carta').fill('Segura o alvo.')
  await editor.getByRole('button', { name: 'Pronto' }).click()
  await expect(placar(page, 'Conhece 2 de 1')).toHaveAttribute('data-passou', 'true')
  await expect.poll(async () => (await gravada(api, ficha)).cards.find((c: SheetJson) => c.name === 'Prender')).toMatchObject({ suit: 'controle', cost: null, known: true, carried: true, description: 'Segura o alvo.' })
  expect((await gravada(api, ficha)).essence.suits).toEqual(['ataque', 'controle'])

  await botao(page, 'Guardar').click()
  await expect.poll(async () => (await gravada(api, ficha)).cards.find((c: SheetJson) => c.name === 'Prender').carried).toBe(false)
  await botao(page, 'Pôr na mão').click()
  await page.locator('.dv-baralho-acoes').getByRole('button', { name: 'Editar' }).click()
  await editor.getByRole('button', { name: 'Aumentar o custo' }).click()
  await editor.getByRole('button', { name: 'Aumentar o custo' }).click()
  await expect.poll(async () => (await gravada(api, ficha)).cards.find((c: SheetJson) => c.name === 'Prender')).toMatchObject({ cost: 1, carried: true })
  await editor.getByRole('button', { name: 'Excluir' }).click()
  await editor.getByRole('button', { name: 'Confirmar exclusão' }).click()

  await botao(page, 'Cartas sem naipe (1)').click()
  await popup(page, 'Cartas sem naipe').getByRole('button', { name: 'Ataque' }).click()
  await expect(popup(page, 'Cartas sem naipe')).toBeHidden()
  await botao(page, 'Deixar de dominar Controle').click()
  await expect.poll(async () => { const s = await gravada(api, ficha); return [s.cards.map((c: SheetJson) => [c.id, c.suit]), s.essence.suits] })
    .toEqual([[['impulso', 'ataque'], ['solta', 'ataque']], ['ataque']])
})

test('manifestações: conjurar abre o painel 3D; nova e editar abrem a bancada no lugar das peças', async ({ page, api }, info) => {
  const ficha = await api.ready(recruit('Nivaldo'))
  await abrir(page, ficha.id)
  await escolhida(page).getByRole('button', { name: 'Conjurar', exact: true }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Conjurar Vendaval' })).toBeVisible()
  await expect(page.locator('dialog[open] canvas')).toBeVisible({ timeout: 40_000 })
  await botao(page, 'Cancelar').click()
  await expect(page.getByRole('heading', { level: 2, name: 'Conjurar Vendaval' })).toHaveCount(0)

  const bancada = page.locator('.essencia-bancada')
  await botao(page, 'Nova manifestação').click()
  await expect(bancada).toHaveAccessibleName('Nova manifestação')
  await expect(page.locator('.essencia')).toHaveCount(0)
  await medir2(page, info.project.name)
  await botao(page, 'Cancelar').click()
  await expect(page.getByRole('group', { name: 'Manifestações da ficha' })).toBeFocused()
  await escolhida(page).getByRole('button', { name: 'Editar', exact: true }).click()
  await expect(bancada.getByLabel('Nome da manifestação')).toHaveValue('Vendaval')
  expect((await gravada(api, ficha)).manifestations).toHaveLength(1)
  await expect(alerts(page)).toHaveCount(0)
})
async function medir2(page: Page, projeto: string) {
  const { lado, baixo } = await sobra(page)
  expect.soft(lado).toBeNull()
  if (projeto !== 'celular') expect.soft(baixo).toBeNull()
}

test('escolher efeito: nenhum texto passa da sua placa', async ({ page, api }, info) => {
  const ficha = await api.ready(recruit('Nivaldo'))
  await page.goto(`/ficha/${ficha.id}?aba=essencia`, { timeout: 60_000 })
  await page.getByRole('region', { name: 'Formas e efeitos' }).getByRole('button', { name: 'Adicionar efeito' }).first().click()
  const placas = popup(page, 'Novo efeito').locator('.dv-campos-opcao')
  await expect(placas.first()).toBeVisible()
  await page.waitForTimeout(1100)
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `novo-efeito-${info.project.name}.png`) })
  expect(await placas.count()).toBeGreaterThan(5)
  const vazam = await placas.evaluateAll(lista => lista.filter(placa => {
    const { top, bottom } = placa.getBoundingClientRect(), texto = placa.querySelector('.dv-campos-opcao-texto')!.getBoundingClientRect()
    return texto.top < top + 4 || texto.bottom > bottom - 8
  }).map(placa => placa.textContent))
  expect(vazam).toEqual([])
})
