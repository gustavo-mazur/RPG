import { join } from 'node:path'
import type { Browser, Page } from '@playwright/test'
import { Api, createAccount, expect, guestContext, test } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit, type SheetJson } from './support/sheets'

/**
 * A ficha só para ler, no link (`/ler#segredo`) e na campanha do mestre. No computador (1919 × 909) e no celular (390 × 844).
 * Todo pedido das páginas é observado: nenhum pode gravar. Com `E2E_CAPTURAS`, guarda as imagens nessa pasta.
 */
const LONGO = 'Maximiliana Vasconcelos de Albuquerque e Sá Figueiredo Montenegro'
const ABAS = ['Jogar', 'Personagem', 'Essência', 'Mochila', 'Perfil']
/** O que edita, usa, gasta ou leva a uma parte que a leitura não tem. */
const PROIBIDOS = /^(Editar|Usar$|Conjurar|Rolar|Rolagem livre|Atacar$|Nov[oa] |Novo$|Adicionar|Remover|Excluir|Guardar|Trocar (?!ficha$)|Pôr |Preparar|Dominar|Deixar de dominar|Diminuir|Aumentar|Desfazer|Histórico|Compartilhar|Anotações|Dinheiro|Ajustes|Escolher imagem|Enquadrar|\+|Criar)/
/** JPEG de 1 × 1. */
const pixel = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k='

const item = (id: string, name: string, mais: SheetJson = {}): SheetJson =>
  ({ id, name, kind: 'item', description: '', quantity: 1, spaces: 1, prepared: false, equipped: false, ...mais })
const tecnica = (id: string, name: string, m: SheetJson = {}) => ({
  id, name, description: 'Todo objeto sólido entre o conjurador e a parede do fundo perde o peso.', form: 'emanacao', effects: ['dano'], time: 'padrao', range: 'curto', resolution: 'direct', complex: false, subtotal: 2, reason: '', damage: '2d6', ...m,
})
const carta = (id: string, name: string, suit: string, m: SheetJson = {}) => ({ id, name, description: 'Texto da carta escrito pelo jogador.', suit, cost: 1, known: true, carried: true, ...m })
const condicao = (id: string, name: string, m: SheetJson = {}) => ({ id, name, description: '', origin: '', target: 'percepcao', value: -2, duration: 'round', remaining: 2, ...m })

/** Muito de tudo, com nomes longos. */
const cheia = (): SheetJson => ({
  squad: 'Contenção e Resgate Avançado', rank: 'Primeiro-tenente', overload: 2, pv: 3, capacity: 9, money: 1234567.89,
  trained: ['brancas', 'disparo', 'fogo', 'protecao-1', 'protecao-2', 'ciberneticos', 'essencia'], proficiencies: ['Ferramentas de arrombamento e chaves falsas de alta segurança'],
  essence: {
    concept: 'Desinteresse absoluto e irrevogável', primaryForm: 'Bocejos longos e contagiantes', primaryEffect: 'Proteção contra insistência',
    description: 'Tudo que chega perto perde a força, como se não valesse o esforço. '.repeat(12),
    forms: ['emanacao', 'fortificacao-revestimento', 'conjuracao', 'manipulacao', 'transformacao'], effects: ['dano', 'recuperacao', 'protecao', 'condicao', 'movimentacao'],
    suits: ['ataque', 'controle', 'efeitos', 'utilidade'],
  },
  items: [
    item('a1', 'Machadinha cerimonial da guarda do setor noroeste', { kind: 'weapon', prepared: true, equipped: true, damage: '1d6', damageType: 'Cortante', melee: true, proficiency: 'brancas', description: 'Cabo curto, presa no cinto.' }),
    item('a2', 'Pistola', { kind: 'weapon', prepared: true, equipped: true, damage: '2d6', proficiency: 'fogo' }),
    item('a3', 'Besta', { kind: 'weapon', prepared: true, equipped: true, damage: '1d8', proficiency: 'disparo' }),
    item('e1', 'Escudo de patrulha', { kind: 'shield', prepared: true, equipped: true, defense: 3 }),
    item('k1', 'Kit de primeiros socorros', { kind: 'kit', prepared: true }),
    ...['Corda, 10 m', 'Lanterna', 'Ração', 'Mapa', 'Rádio'].map((n, i) => item('c' + i, n, { quantity: i + 1 })),
  ],
  implants: ['Olho de vigia', 'Braço hidráulico de carga pesada', 'Ouvido', 'Pulmão'].map((name, i) => ({ id: 'i' + i, name, description: 'Peça de campo.', cybernetic: i % 2 === 0, days: i * 5, installed: i < 1 })),
  manifestations: ['Desmaterialização progressiva do corredor', 'Absorver', 'Peso morto', 'Bocejo', 'Eco', 'Muralha', 'Véu', 'Queda lenta', 'Contrapeso', 'Silêncio']
    .map((nome, i) => tecnica('t' + i, nome, { subtotal: i === 4 ? null : 1 + i % 5 })),
  cards: ['Superação', 'Intensificar', 'Erosão', 'Aceleração', 'Controle', 'Eco', 'Fortificação corporal', 'Desmaterialização']
    .map((nome, i) => carta('m' + i, nome, ['ataque', 'controle', 'efeitos', 'utilidade'][i % 4], { cost: i === 2 ? null : 1 + i })),
  conditions: [condicao('k1', 'Tonto'), condicao('k2', 'Vulnerabilidade prolongada', { duration: 'manual', remaining: 0, target: '', value: 0, description: 'Sofre mais dano enquanto estiver caído.' }), condicao('k3', 'Lento', { target: 'movement', remaining: 1 })],
})
async function levarTudo(api: Api, nome = LONGO) {
  const ficha = await api.act(await api.ready(recruit(nome)), cheia(), 'Preparo')
  await api.call('POST', `/characters/${ficha.id}/portrait`, { image: pixel, thumb: pixel, crop: { x: 0, y: 0, zoom: 1 } })
  const { revision } = await api.call<{ revision: number }>('GET', `/characters/${ficha.id}/profile`)
  await api.call('PATCH', `/characters/${ficha.id}/profile`, { revision, description: 'Alta, de casaco comprido. '.repeat(20), history: 'Cresceu no andar que falta. '.repeat(60) })
  return ficha
}
const compartilhar = (api: Api, id: string) => api.call<{ id: string; token: string }>('POST', `/characters/${id}/shares`, {})

const tamanho = (celular: boolean) => celular ? { width: 390, height: 844 } : { width: 1919, height: 909 }
const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
const popup = (page: Page) => page.locator('dialog[open]')
const fechar = async (page: Page) => { await page.keyboard.press('Escape'); await expect(popup(page)).toHaveCount(0) }
const irPara = async (page: Page, aba: string) => {
  await page.getByRole('navigation', { name: 'Abas da ficha' }).getByText(aba, { exact: true }).click()
  await expect(titulo(page, aba)).toBeVisible()
}
const voltarAAba = (page: Page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))

/** Guarda todo pedido à API, menos os que a página pode fazer. */
function observar(page: Page, permitidos: RegExp) {
  const estranhos: string[] = []
  page.on('request', r => {
    const { pathname } = new URL(r.url())
    if (pathname.startsWith('/api/') && (r.method() !== 'GET' || !permitidos.test(pathname))) estranhos.push(r.method() + ' ' + pathname)
  })
  return estranhos
}
async function medir(page: Page, celular: boolean, nome: string) {
  await page.mouse.move(0, 0)
  await page.waitForTimeout(900)
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `${nome}-${celular ? 'celular' : 'pc'}.png`), fullPage: celular && !await popup(page).count() })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, nome + ': rolagem lateral').toBeNull()
  if (celular) return
  expect.soft(baixo, nome + ': rolagem vertical').toBeNull()
  expect.soft(await page.evaluate(() => {
    const area = document.querySelector('.conta-area')!.getBoundingClientRect()
    return [...document.querySelectorAll('.conta-area > * > *, .conta-area .dv-painel, .conta-area .dv-botao')].filter(e => {
      const c = e.getBoundingClientRect()
      return c.width > 1 && c.height > 1 && !e.closest('dialog, .dv-campos-rola') && (c.bottom > area.bottom + 2 || c.right > area.right + 2)
    }).map(e => String(e.getAttribute('class')).slice(0, 60)).slice(0, 5)
  }), nome + ': passa da área').toEqual([])
}
/** Nenhum botão à vista promete o que a leitura não faz. */
async function soLeitura(page: Page, onde: string) {
  const nomes = await page.locator('button:visible, a:visible, input:visible, textarea:visible').evaluateAll(todos => todos.map(e => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim()))
  expect.soft(nomes.filter(n => PROIBIDOS.test(n)), onde).toEqual([])
}
async function percorrer(page: Page, celular: boolean, nome: string) {
  for (const aba of ABAS) {
    await irPara(page, aba)
    await soLeitura(page, aba)
    await medir(page, celular, `${nome}-${aba}`)
  }
}

let mestre: ReturnType<typeof createAccount> | undefined
async function mesaDoMestre(browser: Browser, playwright: Parameters<typeof createAccount>[0], baseURL: string, celular: boolean) {
  const { state } = await (mestre ??= createAccount(playwright, baseURL, 'leitura-mestre'))
  const api = new Api(await playwright.request.newContext({ baseURL, storageState: state }))
  const { id } = await api.call<{ id: string }>('POST', '/campaigns', { name: 'O andar que não existe' })
  const { code } = await api.call<{ code: string }>('GET', '/campaigns/' + id)
  const contexto = await browser.newContext({ baseURL, storageState: state, viewport: tamanho(celular), isMobile: celular, hasTouch: celular, locale: 'pt-BR', serviceWorkers: 'block' })
  return { id, code, api, contexto, page: await contexto.newPage() }
}

test.beforeEach(async ({ page }) => {
  test.setTimeout(240_000)
  await page.goto('/personagens', { timeout: 60_000 })
  await expect.poll(async () => new URL(page.url()).pathname === '/' || await titulo(page, 'Personagens').count() > 0, { timeout: 30_000 }).toBe(true)
  test.skip(new URL(page.url()).pathname === '/', 'telas novas ainda não trocadas neste endereço')
})

test('link: cinco abas para ler, com explicações e sem gravar nada', async ({ browser, api, guard }, info) => {
  guard.allow(/status of 404/)
  const celular = info.project.name === 'celular'
  const ficha = await levarTudo(api), link = await compartilhar(api, ficha.id)
  const contexto = await guestContext(browser), page = await contexto.newPage()
  await page.setViewportSize(tamanho(celular))
  guard.attach(page)
  const estranhos = observar(page, /^\/api\/shared\//)
  await page.goto('/ler#' + link.token, { timeout: 60_000 })
  await expect(titulo(page, 'Jogar')).toBeVisible({ timeout: 60_000 })
  await expect(page.getByText('Somente leitura')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Dados', exact: true })).toHaveCount(0)
  await percorrer(page, celular, 'link')
  // O segredo continua no endereço ao trocar de aba, e recarregar volta à mesma aba.
  expect(new URL(page.url()).hash).toBe('#' + link.token)
  await expect(page.getByText(/^Cresceu no andar/)).toBeVisible()
  await expect(page.locator('.perfil img').first()).toHaveAttribute('src', /^blob:/)
  await page.reload()
  await expect(titulo(page, 'Perfil')).toBeVisible({ timeout: 40_000 })

  await irPara(page, 'Jogar')
  await page.locator('.jogar-testar').getByRole('button', { name: /^Luta/ }).click()
  await expect(popup(page).getByText(/Livro, p\./)).toBeVisible()
  await fechar(page)
  await page.locator('.jogar-testar').getByRole('button', { name: 'Ver todas' }).click()
  await soLeitura(page, 'Todas as perícias')
  await fechar(page)
  await page.locator('.jogar-condicoes').getByRole('button', { name: /^Ver todas/ }).click()
  await expect(popup(page).getByText('Sofre mais dano enquanto estiver caído.')).toBeVisible()
  await soLeitura(page, 'Condições')
  await fechar(page)
  await page.locator('.jogar-habilidades').getByRole('button', { name: 'Ler' }).first().click()
  await expect(popup(page)).toBeVisible()
  await fechar(page)

  await irPara(page, 'Personagem')
  await page.getByRole('button', { name: 'Ver as contas' }).click()
  await expect(popup(page).getByText('De onde vêm os números')).toBeVisible()
  await fechar(page)

  await irPara(page, 'Essência')
  await page.getByRole('button', { name: 'Ler a descrição' }).click()
  await expect(popup(page).getByText(/^Tudo que chega perto/)).toBeVisible()
  await fechar(page)
  await page.getByRole('button', { name: 'No livro' }).click()
  await expect(popup(page).getByText(/Efeito, p\./)).toBeVisible()
  await fechar(page)
  await page.getByRole('button', { name: /^Ver todas/ }).click()
  await soLeitura(page, 'Todas as manifestações')
  await fechar(page)

  await irPara(page, 'Mochila')
  await page.locator('.mochila-uso').getByRole('button', { name: /Machadinha/ }).click()
  await expect(popup(page).getByText('Cabo curto, presa no cinto.')).toBeVisible()
  await soLeitura(page, 'Item')
  await fechar(page)
  await page.locator('.mochila-implantes').getByRole('button', { name: /^Olho de vigia/ }).click()
  await expect(popup(page).getByText('Peça de campo.')).toBeVisible()
  await fechar(page)

  expect(estranhos, 'pedidos que a leitura não pode fazer').toEqual([])
  // Revogado com a ficha aberta: ela sai da tela.
  await api.call('DELETE', `/characters/${ficha.id}/shares/${link.id}`)
  await page.waitForTimeout(5_200)
  await voltarAAba(page)
  await expect(page.getByText('Link inválido ou revogado')).toBeVisible()
  await expect(page.locator('.mochila')).toHaveCount(0)
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => /^(rpg|texto):/.test(k)))).toEqual([])
  await contexto.close()
})

test('link: ficha quase vazia e resposta incompleta não quebram a tela', async ({ browser, api, guard }, info) => {
  const celular = info.project.name === 'celular'
  const rascunho = await api.draft(), { token } = await compartilhar(api, rascunho.id)
  const contexto = await guestContext(browser), page = await contexto.newPage()
  await page.setViewportSize(tamanho(celular))
  guard.attach(page)
  await page.goto('/ler#' + token, { timeout: 60_000 })
  await expect(titulo(page, 'Jogar')).toBeVisible({ timeout: 60_000 })
  await percorrer(page, celular, 'vazia')

  await page.route('**/api/shared/character', rota => rota.fulfill({ json: { id: rascunho.id, name: 'Só o nome', active: true, revision: 1, sheet: { name: 'Só o nome', attributes: { forca: 2 }, essence: null } } }))
  await page.goto('/ler?aba=anotacoes#' + token)
  await page.reload()
  // Aba que a leitura não tem abre em Jogar.
  await expect(titulo(page, 'Jogar')).toBeVisible({ timeout: 40_000 })
  for (const aba of ABAS) { await irPara(page, aba); await expect(page.getByText('Só o nome').filter({ visible: true }).first()).toBeVisible() }
  await contexto.close()
})

test('mestre: lê, troca de ficha, rola dados livres e perde o acesso', async ({ browser, playwright, baseURL, api, guard }, info) => {
  guard.allow(/status of 404/)
  const celular = info.project.name === 'celular'
  const mesa = await mesaDoMestre(browser, playwright, baseURL!, celular), { page } = mesa
  guard.attach(page)
  await api.call('POST', '/campaigns/join', { code: mesa.code })
  const ficha = await levarTudo(api), outra = await api.ready(recruit('Dalva Reis'))
  for (const { id } of [ficha, outra]) await api.call('POST', `/campaigns/${mesa.id}/characters`, { characterId: id })
  const antes = await api.get(ficha.id)
  const estranhos = observar(page, new RegExp(`^/api/(auth/me|campaigns/${mesa.id}(/characters/[\\w-]+)?|characters/[\\w-]+/portrait/(full|thumb))$`))
  await page.goto(`/campanhas/${mesa.id}/ficha/${ficha.id}`, { timeout: 60_000 })
  await expect(titulo(page, 'Jogar')).toBeVisible({ timeout: 60_000 })
  await percorrer(page, celular, 'mestre')
  await expect.poll(() => page.locator('.perfil img').first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0)

  await page.getByRole('button', { name: 'Dados', exact: true }).click()
  const bandeja = page.locator('dialog.dv-rolagem[open]')
  await expect(bandeja.getByText('Rolagem livre')).toBeVisible()
  await bandeja.getByRole('button', { name: /mais.*d20|d20.*mais|aumentar.*d20|d20/i }).last().click()
  await bandeja.getByRole('button', { name: 'Rolar', exact: true }).click()
  await expect(bandeja.getByRole('button', { name: 'Rolar de novo' })).toBeEnabled({ timeout: 30_000 })
  await bandeja.getByRole('button', { name: 'Fechar', exact: true }).last().click()
  await expect(bandeja).toHaveCount(0)

  // A outra ficha abre na mesma aba.
  await page.getByRole('button', { name: 'Trocar ficha' }).click()
  await medir(page, celular, 'mestre-trocar')
  await popup(page).getByRole('button', { name: 'Ler Dalva Reis' }).click()
  await page.waitForURL(url => url.pathname.endsWith(outra.id), { timeout: 40_000 })
  await expect(titulo(page, 'Perfil')).toBeVisible({ timeout: 40_000 })
  await expect(page.getByText('Dalva Reis').first()).toBeVisible()
  await expect(page.getByText(/^Cresceu no andar/)).toHaveCount(0)

  // Retirada pelo jogador: sai da tela do mestre.
  await api.call('DELETE', `/campaigns/${mesa.id}/characters/${outra.id}`)
  await page.waitForTimeout(5_200)
  await voltarAAba(page)
  await expect(page.getByText('Esta ficha não está mais na campanha.')).toBeVisible()
  await expect(page.locator('.perfil')).toHaveCount(0)
  await medir(page, celular, 'mestre-retirada')
  expect(estranhos, 'pedidos que a leitura não pode fazer').toEqual([])
  expect((await api.get(ficha.id)).revision).toBe(antes.revision)
  await page.getByRole('button', { name: 'Ver campanha' }).click()
  await page.waitForURL(url => url.pathname === '/campanhas/' + mesa.id, { timeout: 40_000 })
  await mesa.contexto.close()
})

test('mestre: anotações da campanha, com salvamento automático e só para ele', async ({ browser, playwright, baseURL, api, guard }, info) => {
  const celular = info.project.name === 'celular'
  const mesa = await mesaDoMestre(browser, playwright, baseURL!, celular), { page } = mesa
  guard.attach(page)
  await api.call('POST', '/campaigns/join', { code: mesa.code })
  const fichas = []
  for (const nome of [LONGO, 'Dalva Reis', 'Irene Salgado', 'Tomé Quadros']) {
    const ficha = await api.ready(recruit(nome))
    await api.call('POST', `/campaigns/${mesa.id}/characters`, { characterId: ficha.id })
    fichas.push(ficha)
  }
  for (let i = 0; i < 6; i++) await mesa.api.call('POST', `/campaigns/${mesa.id}/notes`, { id: crypto.randomUUID(), title: 'Consequência da queda ' + i, body: 'Caiu com a Sobrecarga cheia. '.repeat(8), aboutId: fichas[i % 4].id })
  type Nota = { title: string; body: string; aboutId: string | null }
  const notas = () => mesa.api.call<Nota[]>('GET', `/campaigns/${mesa.id}/notes`)

  await page.goto('/campanhas/' + mesa.id, { timeout: 60_000 })
  const caderno = page.getByRole('region', { name: 'Anotações do mestre' })
  await expect(caderno.getByRole('list', { name: 'Notas' }).getByRole('listitem')).toHaveCount(6, { timeout: 40_000 })
  await medir(page, celular, 'notas-lista')
  await caderno.getByRole('button', { name: 'Nova nota' }).click()
  await caderno.getByRole('textbox', { name: 'Título' }).fill('Próxima cena')
  await caderno.getByRole('textbox', { name: 'Texto da nota' }).fill('O elevador abre no andar que falta.')
  await caderno.getByRole('combobox', { name: 'Sobre' }).selectOption({ label: 'Dalva Reis' })
  await expect(caderno.getByText('Texto salvo')).toBeVisible({ timeout: 15_000 })
  await expect.poll(async () => (await notas()).find(n => n.title === 'Próxima cena')).toMatchObject({ body: 'O elevador abre no andar que falta.', aboutId: fichas[1].id })
  await medir(page, celular, 'notas-folha')

  await page.reload()
  await caderno.getByRole('button', { name: /^Dalva Reis/ }).click()
  await expect(caderno.getByRole('list', { name: 'Notas' }).getByRole('listitem')).toHaveCount(3, { timeout: 40_000 })
  await caderno.getByRole('list', { name: 'Notas' }).getByText('Próxima cena').click()
  await caderno.getByRole('button', { name: 'Excluir', exact: true }).click()
  await caderno.getByRole('alertdialog').getByRole('button', { name: 'Excluir' }).click()
  await expect.poll(async () => (await notas()).length).toBe(6)
  await api.call('GET', `/campaigns/${mesa.id}/notes`, undefined, 404)
  await mesa.contexto.close()
})
