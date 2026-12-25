import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { Quaternion } from '../packages/ui/node_modules/three'
import { faceDeCima, solido, type Faces } from '../packages/ui/src/caixa-dados/solidos'
import { expect, test, type Api } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit, type SheetJson } from './support/sheets'

/**
 * Painel de rolagem e rolagem livre, no computador (1919 × 909) e no celular (390 × 844), com os dados 3D de verdade.
 * Com `E2E_CAPTURAS=<pasta>`, guarda uma imagem de cada situação.
 */
test.beforeEach(async ({ page }, info) => {
  test.setTimeout(150_000)
  await page.setViewportSize(info.project.name === 'celular' ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  // O three.js avisa cada cena criada a quem deixar este ouvinte pronto: é como o teste enxerga os dados 3D.
  await page.addInitScript(() => {
    const ouvinte = new EventTarget(), cenas: unknown[] = []
    ouvinte.addEventListener('observe', e => { const c = (e as CustomEvent).detail; if (c.isScene) cenas.push(c) })
    Object.assign(window, { __THREE_DEVTOOLS__: ouvinte, cenas })
  })
  await page.goto('/personagens', { timeout: 60_000 })
  const titulo = page.getByRole('heading', { level: 1, name: 'Personagens', exact: true })
  await expect(titulo.first()).toBeVisible({ timeout: 30_000 })
})

type Pedido = { tipo: string; id?: string }
/** Combatente com tudo o que muda uma rolagem de ataque. Força 2 é o atributo de Sobrecarga: d4. */
const lutador = (): SheetJson => {
  const s = recruit('Nivaldo Epaminondas')
  return {
    ...s, attributes: { ...s.attributes, forca: 2, vigor: 2 }, overloadAttribute: 'forca',
    abilities: ['golpe-poderoso', 'atualidade-com-armas-brancas', 'esquiva-instintiva'].map(id => ({ id })),
    items: [{ id: 'machadinha', name: 'Machadinha', description: '', kind: 'weapon', quantity: 1, spaces: 1, prepared: true, equipped: true, melee: true, damage: '1d6', damageType: 'Cortante', critical: '', range: '', proficiency: 'brancas' }],
  }
}
async function preparar(page: Page, api: Api, folha: SheetJson = lutador(), mudanca: SheetJson = {}) {
  let ficha = await api.ready(folha)
  if (Object.keys(mudanca).length) ficha = await api.act(ficha, mudanca, 'Preparo')
  await page.goto(`/ficha/${ficha.id}?aba=jogar`, { timeout: 60_000 })
  await expect(botaoDados(page)).toBeVisible({ timeout: 40_000 })
  return ficha
}
const botaoDados = (page: Page) => page.getByRole('banner').getByRole('button', { name: 'Dados' })
const painel = (page: Page) => page.locator('dialog.dv-rolagem[open]')
const botao = (page: Page, nome: string | RegExp) => painel(page).getByRole('button', { name: nome, exact: typeof nome === 'string' })
const placa = (page: Page) => painel(page).locator('.dv-rolagem-placa')
const total = (page: Page) => placa(page).locator('strong')

/** A aba Jogar ainda não existe: o teste chama `abrirRolagem` pelo contexto, achado na árvore do React. */
async function abrir(page: Page, pedido: Pedido) {
  await page.evaluate(pedido => {
    const no = document.querySelector('.ficha')!
    let fibra = (no as unknown as Record<string, any>)[Object.keys(no).find(k => k.startsWith('__reactFiber$'))!]
    while (fibra && typeof fibra.memoizedProps?.value !== 'function') fibra = fibra.return
    fibra.memoizedProps.value(pedido)
  }, pedido)
  await expect(painel(page)).toHaveAttribute('data-fase', 'dentro')
  await pronta(page)
}
/** A bandeja 3D no lugar, e não a plana. */
async function pronta(page: Page) {
  await expect(painel(page).locator('.dv-rolagem-bandeja canvas')).toBeVisible({ timeout: 40_000 })
  await expect(painel(page).locator('.dv-rolagem-bandeja svg')).toHaveCount(0)
}
const parar = (page: Page) => expect(painel(page).locator('.dv-rolagem-corpo[data-rolando]')).toHaveCount(0, { timeout: 25_000 })

/** O que a bandeja recebeu para mostrar em cima de cada dado. Parte da raiz, porque o elemento pode apontar para uma versão antiga da árvore. */
const naBandeja = (page: Page) => page.evaluate(() => {
  const no = document.querySelector('.dv-rolagem-bandeja')!
  let topo = (no as unknown as Record<string, any>)[Object.keys(no).find(k => k.startsWith('__reactFiber$'))!]
  while (topo.return) topo = topo.return
  const fila = [topo.stateNode.current]
  for (let fibra; (fibra = fila.pop());) {
    if (typeof fibra.memoizedProps === 'object' && 'lance' in (fibra.memoizedProps ?? {})) return (fibra.memoizedProps.lance?.dados ?? []) as { faces: number; valor: number; mantido: boolean }[]
    if (fibra.sibling) fila.push(fibra.sibling)
    if (fibra.child) fila.push(fibra.child)
  }
  throw new Error('Bandeja não encontrada.')
})
const nasFichas = (page: Page) => painel(page).locator('.dv-rolagem-dado').evaluateAll(todas => todas.map(f => ({
  faces: Number(f.querySelector('.dv-rolagem-origem b')!.textContent!.slice(1)), valor: Number(f.querySelector('.dv-rolagem-face b')?.textContent ?? NaN),
})))
/** Giro de cada dado desenhado. Cada um tem três malhas iguais: corpo, contorno e sombra. */
const girosNaCena = (page: Page) => page.evaluate(() => {
  const cena = (window as unknown as { cenas: any[] }).cenas.at(-1)
  return cena.children[0].children.filter((_: unknown, i: number) => i % 3 === 0).map((m: any) => m.quaternion.toArray() as number[]) as number[][]
})
/** Dados 3D, bandeja, fichas e placa contam a mesma história. */
async function confere(page: Page, soma = 0) {
  const bandeja = await naBandeja(page)
  await expect.poll(async () => (await girosNaCena(page)).map((q, i) => faceDeCima(solido(bandeja[i]?.faces as Faces), new Quaternion().fromArray(q))?.valor), { message: 'face de cima dos dados 3D' })
    .toEqual(bandeja.map(d => d.valor))
  expect(await nasFichas(page)).toEqual(bandeja.map(({ faces, valor }) => ({ faces, valor })))
  for (const { faces, valor } of bandeja) { expect(valor).toBeGreaterThanOrEqual(1); expect(valor).toBeLessThanOrEqual(faces) }
  await expect(total(page)).toHaveText(String(bandeja.reduce((n, d) => n + (d.mantido ? d.valor : 0), soma)))
  return bandeja
}
const PARTES = ['.dv-rolagem-titulo', '.dv-rolagem-opcoes', '.dv-rolagem-bandeja', '.dv-rolagem-placa', '.dv-rolagem-dados', '.dv-rolagem-acoes']
const lugares = (page: Page) => page.evaluate(partes => partes.map(p => {
  const c = document.querySelector('dialog.dv-rolagem ' + p)!.getBoundingClientRect(), topo = document.querySelector('dialog.dv-rolagem')!.scrollTop
  return [p, Math.round(c.left), Math.round(c.top + topo), Math.round(c.width), Math.round(c.height)].join(' ')
}), PARTES)

async function medir(page: Page, projeto: string, nome: string) {
  await page.waitForTimeout(500)
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `${nome}-${projeto}.png`) })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, nome + ': rolagem lateral').toBeNull()
  if (projeto !== 'celular') expect.soft(baixo, nome + ': rolagem vertical').toBeNull()
  const erros = await page.evaluate(largo => {
    const dialogo = document.querySelector('dialog.dv-rolagem[open]')
    if (!dialogo) return []
    const nomes: string[] = []
    if (dialogo.scrollWidth > dialogo.clientWidth) nomes.push('painel rola para o lado')
    if (largo && dialogo.scrollHeight > dialogo.clientHeight) nomes.push('painel rola para baixo')
    for (const e of dialogo.querySelectorAll('*')) {
      const c = e.getBoundingClientRect()
      if (c.width <= 1 || c.height <= 1 || e.closest('.dv-mao, .dv-oculto, .dv-moldura')) continue
      if (c.left < -1 || c.right > innerWidth + 1) nomes.push('fora: ' + e.className)
      const estilo = getComputedStyle(e)
      // Texto cortado: o conteúdo é maior que a caixa que o esconde.
      if (largo && /auto|scroll/.test(estilo.overflowY) && e.scrollHeight > e.clientHeight + 1) nomes.push('rola por dentro: ' + e.className)
      if (!e.children.length && e.textContent && e.scrollWidth > e.clientWidth + 1 && estilo.display !== 'inline' && estilo.textOverflow !== 'ellipsis' && e.tagName !== 'OPTION') nomes.push('texto passa: ' + e.className + ' ' + e.textContent)
    }
    return nomes
  }, projeto !== 'celular')
  expect.soft(erros, nome).toEqual([])
}

/** Depois de confirmar: se o dano rola, o painel fica com ele; senão, fecha. Não rolar o dano é uma escolha. */
async function semDano(page: Page, vaiAoDano: boolean) {
  if (vaiAoDano) {
    await expect(botao(page, 'Rolar dano')).toBeVisible()
    await page.waitForTimeout(450)
    await botao(page, 'Encerrar').click()
  }
  await expect(painel(page)).toHaveCount(0)
}

test('ataque: dados 3D, nada muda de lugar, fechar não perde e a cobrança é uma só', async ({ page, api }, info) => {
  const ficha = await preparar(page, api)
  await abrir(page, { tipo: 'ataque', id: 'machadinha' })
  await expect(painel(page).getByRole('heading', { name: 'Atacar com Machadinha' })).toBeVisible()
  await expect(painel(page).getByText(/vantagem/i)).toHaveCount(0)
  await painel(page).getByText('2 PE', { exact: true }).first().click()
  await painel(page).getByRole('textbox', { name: 'Defesa do alvo' }).fill('13')
  await botao(page, 'Aumentar: Defesa do alvo').click()
  await page.evaluate(() => document.querySelector('dialog.dv-rolagem')!.scrollTo(0, 0))
  await medir(page, info.project.name, 'ataque-antes')
  const antes = await lugares(page)

  await botao(page, 'Rolar').dblclick()
  await expect(botao(page, 'Rolando…')).toBeDisabled()
  await expect(placa(page).getByText('Rolando…')).toBeVisible()
  expect(await painel(page).locator('.dv-rolagem-face b').count(), 'o valor não aparece antes de o dado parar').toBe(0)
  await page.waitForTimeout(450)
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `ataque-no-ar-${info.project.name}.png`) })
  expect(await lugares(page)).toEqual(antes)
  await parar(page)
  const dados = await confere(page)
  expect(dados.map(d => d.faces)).toEqual([20, 4, 4, 6])
  expect(dados.filter(d => d.mantido)).toHaveLength(2)
  const soma = Number(await total(page).textContent())
  await expect(placa(page)).toContainText(soma >= 14 ? 'Acertou' : 'Errou')
  await expect(painel(page).getByRole('status')).toContainText(`total ${soma}`)
  expect(await lugares(page)).toEqual(antes)
  await medir(page, info.project.name, 'ataque-resultado')
  expect((await api.get(ficha.id)).sheet.pe, 'nada foi cobrado ainda').toBe(ficha.sheet.pe)

  // Fechar sem querer e abrir de novo: os mesmos dados, já parados.
  await page.keyboard.press('Escape')
  await expect(painel(page)).toHaveCount(0)
  await abrir(page, { tipo: 'ataque', id: 'machadinha' })
  expect(await confere(page)).toEqual(dados)

  await botao(page, 'Confirmar ataque').dblclick()
  await semDano(page, soma >= 14)
  await expect.poll(async () => (await api.get(ficha.id)).sheet.pe).toBe(ficha.sheet.pe - 2)
  expect((await api.history(ficha.id)).filter(a => a.action.startsWith('Luta · ' + soma))).toHaveLength(1)
  await abrir(page, { tipo: 'ataque', id: 'machadinha' })
  await expect(botao(page, 'Rolar')).toBeEnabled()
})

test('fechar com os dados no ar guarda a jogada', async ({ page, api }) => {
  await preparar(page, api)
  await abrir(page, { tipo: 'pericia', id: 'luta' })
  await botao(page, 'Rolar').click()
  await expect(botao(page, 'Rolando…')).toBeVisible()
  const sorteados = await naBandeja(page)
  await botao(page, 'Fechar').click()
  await expect(painel(page)).toHaveCount(0)
  await abrir(page, { tipo: 'pericia', id: 'luta' })
  expect(await confere(page)).toEqual(sorteados)
})

test('Sobrecarga: aumentar, manter, rerrolar e trocar o dado', async ({ page, api }, info) => {
  const ficha = await preparar(page, api)
  await abrir(page, { tipo: 'ataque', id: 'machadinha' })
  await painel(page).getByText('+1 passo', { exact: true }).click()
  await painel(page).getByText('Além do limite').click()
  await expect(painel(page).locator('[data-tipo=sobrecarga] dd')).toContainText('2')
  await botao(page, 'Rolar').click()
  await parar(page)
  const dados = await confere(page)
  expect(dados.map(d => d.faces)).toEqual([20, 6, 4, 6])
  expect(dados.filter(d => d.mantido)).toHaveLength(3)
  expect(dados[1].mantido).toBe(true)
  // Um dado de perícia no lugar do outro.
  const fora = dados.findIndex(d => !d.mantido)
  await painel(page).locator('.dv-rolagem-dado').nth(fora).locator('button').first().click()
  expect((await confere(page))[fora].mantido).toBe(true)

  await botao(page, 'Rerrolar o d6, Força, +1 Sobrecarga').click()
  expect(await naBandeja(page), 'só o dado rerrolado cai').toHaveLength(1)
  await parar(page)
  const depois = await confere(page)
  expect(depois.filter((_, i) => i !== 1).map(d => d.valor)).toEqual(dados.filter((_, i) => i !== 1).map(d => d.valor))
  await expect(botao(page, /Rerrolar o d6, Força/)).toHaveCount(0)
  // Acuidade: um dado de perícia por ataque.
  await botao(page, 'Rerrolar o d4, Perícia').click()
  await parar(page)
  await confere(page)
  await expect(botao(page, /^Rerrolar/)).toHaveCount(0)
  await medir(page, info.project.name, 'sobrecarga')
  await botao(page, 'Confirmar ataque').click()
  await expect.poll(async () => (await api.get(ficha.id)).sheet).toMatchObject({ overload: 3, pe: ficha.sheet.pe })
})

test('dados digitados caem na bandeja com os valores escritos', async ({ page, api }, info) => {
  await preparar(page, api)
  await abrir(page, { tipo: 'pericia', id: 'luta' })
  await botao(page, 'Digitar dados').click()
  const campos = painel(page).locator('.dv-rolagem-dado input')
  await expect(campos).toHaveCount(4)
  for (const [i, valor] of ['12', '3', '2', '9'].entries()) await campos.nth(i).fill(valor)
  await expect(botao(page, 'Pôr na mesa')).toBeDisabled()
  await campos.nth(3).fill('5')
  await medir(page, info.project.name, 'digitar')
  await botao(page, 'Pôr na mesa').click()
  await botao(page, 'Pular').click()
  await parar(page)
  expect((await confere(page)).map(d => d.valor)).toEqual([12, 3, 2, 5])
  await expect(total(page)).toHaveText('17')
  await medir(page, info.project.name, 'digitados')
  await botao(page, 'Descartar').click()
  await expect(botao(page, 'Rolar')).toBeEnabled()
})

test('reação: defender sem rolar cobra 1 PE uma vez, e sem PE explica', async ({ page, api }, info) => {
  const ficha = await preparar(page, api, lutador(), { pe: 1 })
  await abrir(page, { tipo: 'reacao', id: 'resistencia' })
  await expect(painel(page).getByRole('checkbox', { name: 'Defesa ativa' })).toBeChecked()
  await expect(botao(page, /Defender sem rolar/)).toHaveCount(0)
  await botao(page, 'Cancelar').click()
  await expect(painel(page)).toHaveCount(0)
  await abrir(page, { tipo: 'habilidade', id: 'esquiva-instintiva' })
  await expect(painel(page).getByRole('checkbox', { name: 'Esquiva Instintiva · 1 PE' })).toBeChecked()
  await medir(page, info.project.name, 'reacao')
  await botao(page, 'Defender sem rolar · 1 PE').dblclick()
  await expect(painel(page)).toHaveCount(0)
  await expect.poll(async () => (await api.get(ficha.id)).sheet.pe).toBe(0)
  expect((await api.history(ficha.id)).filter(a => a.action.includes('defesa sem rolar'))).toHaveLength(1)
  await abrir(page, { tipo: 'reacao', id: 'reflexos' })
  await expect(botao(page, 'Defender sem rolar · 1 PE')).toBeDisabled()
  await expect(painel(page).getByText('Falta 1 PE')).toBeVisible()
  await expect(botao(page, 'Rolar')).toBeDisabled()
})

test('conjuração: cartas no custo, uma cobrança, e a interrompida paga metade sem rolar', async ({ page, api }, info) => {
  const folha = recruit('Nivaldo Epaminondas')
  folha.manifestations[0] = { ...folha.manifestations[0], name: 'Absorver', resolution: 'passive', subtotal: 2 }
  folha.aspects = { ...folha.aspects, defesa: 1, introspeccao: 2 }
  folha.cards = [folha.cards[0], ...[['Superação', 'ataque'], ['Erosão', 'efeitos'], ['Aceleração', 'utilidade']]
    .map(([name, suit], i) => ({ id: 'c' + i, name, description: 'Texto da carta.', suit, cost: 1, known: !i, carried: true }))]
  const ficha = await preparar(page, api, folha)
  await abrir(page, { tipo: 'manifestacao', id: 'vendaval' })
  await expect(painel(page).locator('.dv-rolagem-mostrador')).toHaveText('12')
  await expect(botao(page, 'Aumentar: DT')).toHaveCount(0)
  await painel(page).getByRole('button', { name: /Impulso/ }).click()
  await expect(painel(page).locator('.dv-rolagem-mostrador')).toHaveText('14')
  await expect(painel(page).locator('.dv-rolagem-custo > strong')).toHaveText('4 PE')
  await medir(page, info.project.name, 'conjurar-antes')
  await botao(page, 'Rolar').click()
  await parar(page)
  await confere(page)
  await expect(placa(page)).toContainText(Number(await total(page).textContent()) >= 14 ? 'Passou' : 'Não passou')
  await medir(page, info.project.name, 'conjurar-resultado')
  const passou = Number(await total(page).textContent()) >= 14
  await botao(page, 'Conjurar').click()
  await expect.poll(async () => (await api.get(ficha.id)).sheet.pe).toBe(4)
  await semDano(page, passou)

  await abrir(page, { tipo: 'manifestacao', id: 'vendaval' })
  await painel(page).getByText('Foi interrompida').click()
  await painel(page).getByRole('button', { name: /Impulso/ }).click()
  await expect(painel(page).locator('.dv-rolagem-custo > strong')).toHaveText('2 PE')
  await medir(page, info.project.name, 'conjurar-interrompida')
  await botao(page, 'Confirmar').click()
  await expect.poll(async () => (await api.get(ficha.id)).sheet.pe).toBe(2)
  await abrir(page, { tipo: 'manifestacao', id: 'vendaval' })
  await painel(page).getByRole('button', { name: /Impulso/ }).click()
  await expect(painel(page).getByText('Faltam 2 PE')).toBeVisible()
  await expect(botao(page, 'Rolar')).toBeDisabled()
})

test('conjuração com Sobrecarga do teste é aceita pela API', async ({ page, api }) => {
  const folha = recruit('Nivaldo')
  const ficha = await preparar(page, api, { ...folha, overloadAttribute: 'ser' })
  await abrir(page, { tipo: 'manifestacao', id: 'vendaval' })
  await painel(page).getByText('Além do limite').click()
  await botao(page, 'Rolar').click()
  await parar(page)
  await botao(page, 'Conjurar').click()
  await expect.poll(async () => (await api.get(ficha.id)).sheet).toMatchObject({ pe: ficha.sheet.pe - 3, overload: 1 })
})

test('habilidade: Ataque Poderoso leva ao ataque, e Primeiro Socorros rola a cura', async ({ page, api }, info) => {
  const folha = lutador()
  folha.abilities = [{ id: 'golpe-poderoso' }, { id: 'primeiro-socorros' }, { id: 'esquiva-instintiva' }]
  folha.skills = folha.skills.map((p: SheetJson) => p.id === 'artes' ? { ...p, id: 'medicina' } : p)
  folha.items = [...folha.items, { id: 'kit', name: 'Kit', description: '', kind: 'kit', quantity: 1, spaces: 1, prepared: false, equipped: false }]
  await preparar(page, api, folha)
  await abrir(page, { tipo: 'habilidade', id: 'golpe-poderoso' })
  await painel(page).getByText('Atacar com Machadinha').click()
  await expect(painel(page).locator('.dv-rolagem-custo > strong')).toHaveText('2 PE')
  await medir(page, info.project.name, 'habilidade')
  await botao(page, 'Abrir o teste').click()
  await expect(painel(page).getByRole('heading', { name: 'Atacar com Machadinha' })).toBeVisible()
  await expect(painel(page).getByRole('radio', { name: '2 PE' })).toBeChecked()
  await botao(page, 'Cancelar').click()
  await expect(painel(page)).toHaveCount(0)
  await abrir(page, { tipo: 'habilidade', id: 'primeiro-socorros' })
  await botao(page, 'Rolar').click()
  await parar(page)
  expect((await confere(page)).map(d => d.faces)).toEqual([6, 6])
  await medir(page, info.project.name, 'cura')
  await botao(page, 'Confirmar').click()
  await expect(painel(page)).toHaveCount(0)
})

test('rolagem livre: em qualquer aba, até 10 dados, e a ficha não muda', async ({ page, api }, info) => {
  const ficha = await preparar(page, api)
  for (const nome of ['Personagem', 'Essência', 'Mochila', 'Perfil', 'Anotações', 'Jogar']) {
    await page.getByRole('navigation', { name: 'Abas da ficha' }).getByRole('button', { name: nome }).click()
    await expect(botaoDados(page)).toBeInViewport()
  }
  await medir(page, info.project.name, 'barra')
  await botaoDados(page).click()
  await pronta(page)
  await expect(botao(page, 'Rolar')).toBeDisabled()
  await botao(page, 'Pôr um d20').click()
  await botao(page, 'Pôr um d8').click()
  await botao(page, 'Pôr um d6').click()
  await botao(page, 'Pôr um d6').click()
  for (let i = 0; i < 2; i++) await botao(page, 'Aumentar: Somar ao total').click()
  await expect(painel(page).getByText('1d20 + 1d8 + 2d6 + 2')).toBeVisible()
  await page.evaluate(() => document.querySelector('dialog.dv-rolagem')!.scrollTo(0, 0))
  await medir(page, info.project.name, 'livre-antes')
  const antes = await lugares(page)
  await botao(page, 'Rolar').click()
  await page.waitForTimeout(450)
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `livre-no-ar-${info.project.name}.png`) })
  await parar(page)
  await confere(page, 2)
  expect(await lugares(page)).toEqual(antes)
  await medir(page, info.project.name, 'livre-resultado')
  const saiu = await total(page).textContent()
  await botao(page, 'Fechar').last().click()
  await expect(painel(page)).toHaveCount(0)
  await expect(botaoDados(page)).toBeFocused()

  await botaoDados(page).click()
  await pronta(page)
  await expect(total(page)).toHaveText(saiu!)
  await expect(painel(page).locator('.dv-rolagem-ultimas li b').first()).toHaveText(saiu!)
  await botao(page, 'Limpar').click()
  for (let i = 0; i < 10; i++) await botao(page, `Pôr um d${[20, 12, 10, 8, 6][i % 5]}`).click()
  await expect(painel(page).getByText('A bandeja aguenta 10 dados.')).toBeVisible()
  await expect(botao(page, 'Pôr um d4')).toBeDisabled()
  await botao(page, 'Rolar').click()
  await parar(page)
  await confere(page)
  await page.evaluate(() => document.querySelector('dialog.dv-rolagem')!.scrollTo(0, 0))
  await medir(page, info.project.name, 'livre-dez')
  expect((await api.get(ficha.id))).toMatchObject({ revision: ficha.revision, sheet: ficha.sheet })
})

test('conjunto de dados: troca na hora, sem jogar de novo, e continua escolhido', async ({ page, api }, info) => {
  await preparar(page, api)
  await botaoDados(page).click()
  await pronta(page)
  const conjunto = (nome: string) => painel(page).getByRole('group', { name: 'Conjunto de dados' }).getByRole('button', { name: nome })
  // O conjunto que a placa de vídeo está pintando, em cada dado.
  const pintados = () => page.evaluate(() => {
    const achados: boolean[] = []
    for (const cena of (window as unknown as { cenas: { traverse: (ver: (o: any) => void) => void }[] }).cenas)
      cena.traverse(o => { const u = o.material?.uniforms?.uArcano; if (u) achados.push(u.value) })
    return achados
  })
  await expect(conjunto('Circuito')).toHaveAttribute('aria-pressed', 'true')
  for (const f of [20, 12, 10, 8, 6, 4]) await botao(page, `Pôr um d${f}`).click()
  await botao(page, 'Rolar').click()
  await parar(page)
  const antes = await confere(page), onde = await lugares(page)
  expect(await pintados()).toEqual(Array(6).fill(false))
  await conjunto('Astrolábio').click()
  await expect(conjunto('Astrolábio')).toHaveAttribute('aria-pressed', 'true')
  expect(await pintados()).toEqual(Array(6).fill(true))
  expect(await confere(page)).toEqual(antes)
  expect(await lugares(page)).toEqual(onde)
  await page.evaluate(() => document.querySelector('dialog.dv-rolagem')!.scrollTo(0, 0))
  await medir(page, info.project.name, 'conjunto-astrolabio')

  await page.reload()
  await expect(botaoDados(page)).toBeVisible({ timeout: 40_000 })
  await abrir(page, { tipo: 'pericia', id: 'luta' })
  await expect(conjunto('Astrolábio')).toHaveAttribute('aria-pressed', 'true')
  await botao(page, 'Rolar').click()
  await parar(page)
  await confere(page)
  const cores = await pintados()
  expect(cores.length).toBeGreaterThan(0)
  expect(cores).not.toContain(false)
  await medir(page, info.project.name, 'conjunto-teste')
})

test('movimento reduzido: o resultado sai sem a queda', async ({ page, api }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await preparar(page, api)
  await abrir(page, { tipo: 'pericia', id: 'luta' })
  await botao(page, 'Rolar').click()
  await parar(page)
  await confere(page)
})
