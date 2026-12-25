import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { alerts, expect, test, type Api, type Ficha } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit, type SheetJson } from './support/sheets'

/**
 * A criação de personagem nova, no computador (1919 × 909) e no celular (390 × 844): a moldura e as etapas 1 a 4.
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
const NOMES = ['Perfil', 'Atributos e aspectos', 'Perícias', 'Habilidades', 'Essência e cartas', 'Equipamentos', 'Revisão']
const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome, exact: true })
const popup = (page: Page, nome: string) => page.getByRole('dialog', { name: nome })
const aviso = (page: Page, texto: string | RegExp) => alerts(page).filter({ hasText: texto })
const trilho = (page: Page) => page.getByRole('navigation', { name: 'Etapas da criação' })
const placa = (page: Page, n: number) => trilho(page).getByRole('button', { name: new RegExp(`^${n}\\. `) })
const salvo = (page: Page) => expect(page.locator('.dv-topo-salvo')).toHaveAttribute('data-situacao', 'salvo')
const gravada = async (api: Api, ficha: Ficha) => (await api.get(ficha.id)).sheet
const etapaGuardada = async (api: Api, ficha: Ficha) => (await api.call<{ step: number }>('GET', '/characters/' + ficha.id)).step

async function abrir(page: Page, id: string, etapa: number) {
  await page.goto(`/ficha/${id}/criacao?etapa=${etapa}`, { timeout: 60_000 })
  await expect(titulo(page, NOMES[etapa - 1])).toBeVisible({ timeout: 40_000 })
}

/** Nada passa da janela, e no computador nenhuma lista precisa rolar nem o conteúdo passa da área da etapa. */
async function medir(page: Page, projeto: string, nome: string, { rola = false } = {}) {
  await page.waitForLoadState('networkidle')
  await page.mouse.move(0, 0)
  // As peças assentam antes da foto.
  await page.waitForTimeout(1100)
  const comPopup = await page.locator('dialog[open]').count() > 0, celular = projeto === 'celular'
  if (process.env.E2E_CAPTURAS) await page.screenshot({ path: join(process.env.E2E_CAPTURAS, `${nome}-${projeto}.png`), fullPage: celular && !comPopup })
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, nome + ': rolagem lateral').toBeNull()
  if (!celular) expect.soft(baixo, nome + ': rolagem vertical').toBeNull()
  const defeitos = await page.evaluate(({ comPopup, celular, rola }) => {
    const nomeDe = (e: Element) => e.className + ' “' + (e.textContent ?? '').trim().slice(0, 40) + '”'
    const visiveis = (seletor: string) => [...document.querySelectorAll(seletor)].filter(e => e.getBoundingClientRect().width > 1)
    const achados: string[] = []
    for (const e of visiveis(comPopup ? 'dialog[open] *' : '.conta-topo > *, .criacao-nav *, .criacao-etapa *')) {
      const c = e.getBoundingClientRect()
      if (c.height > 1 && (c.left < -1 || c.right > innerWidth + 1) && !e.closest('.dv-roda-peca') && !e.matches('.dv-nivel')) achados.push('fora da janela: ' + nomeDe(e))
    }
    if (comPopup || celular) return achados.slice(0, 6)
    if (!rola) for (const e of visiveis('.criacao-etapa .dv-rola, .criacao-etapa .dv-credencial-dados')) if (e.scrollHeight > e.clientHeight + 1) achados.push(`rola por dentro (${e.scrollHeight} em ${e.clientHeight}): ` + nomeDe(e))
    // Com a ficha fechada, ou em conflito, não há etapa.
    const etapa = document.querySelector('.criacao-etapa')?.getBoundingClientRect()
    if (!etapa) return achados
    for (const e of visiveis('.criacao-etapa > * > *, .criacao-lado > *, .personagem-grupos > *, .dv-credencial-metade')) {
      const c = e.getBoundingClientRect()
      if (!e.matches('dialog') && c.bottom > etapa.bottom + 2) achados.push(`passa ${Math.round(c.bottom - etapa.bottom)} px da área: ` + nomeDe(e))
    }
    const partes = visiveis('.criacao-mesa > *, .criacao-lado > *, .personagem-popup > *, .criacao-etapa > * > *, .conta-topo > *').filter(e => !e.matches('dialog'))
    for (const [i, a] of partes.entries()) for (const b of partes.slice(i + 1)) {
      if (a.contains(b) || b.contains(a)) continue
      const p = a.getBoundingClientRect(), q = b.getBoundingClientRect()
      const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
      if (x > 2 && y > 2) achados.push(`sobrepostas em ${Math.round(x)} × ${Math.round(y)}: ${nomeDe(a)} / ${nomeDe(b)}`)
    }
    const daRoda = visiveis('.dv-roda-arranjo[data-placa=aberta] .dv-roda-chapa')[0]?.getBoundingClientRect()
    if (daRoda) for (const e of visiveis('.personagem-roda-alto, .personagem-roda-baixo')) {
      const c = e.getBoundingClientRect()
      if (c.bottom > daRoda.top + 1 && c.top < daRoda.bottom - 1) achados.push('encosta na placa da roda: ' + nomeDe(e))
    }
    return achados.slice(0, 8)
  }, { comPopup, celular, rola })
  expect.soft(defeitos, nome).toEqual([])
}

const cheia = (nome = LONGO): SheetJson => ({
  ...recruit(nome), player: 'Jogadora de nome comprido', motivation: 'Encontrar quem sumiu no setor 4 e voltar para contar.',
  aspects: { combate: 0, defesa: 2, criacao: 0, introspeccao: 2, manipulacao: 1, adaptacao: 0 },
  attributes: { forca: 1, destreza: 1, vigor: 3, cognicao: 3, brio: 1, ser: 1 },
  skills: [
    { id: 'conjuracao', source: 'combat', grade: 2 }, { id: 'reflexos', source: 'defense', grade: 2 },
    ...['resistencia', 'determinacao', 'percepcao', 'misticismo', 'medicina'].map(id => ({ id, source: 'aspect', grade: 1 })),
    ...['prestidigitacao', 'sobrevivencia', 'investigacao'].map(id => ({ id, source: 'free', grade: 1 })),
  ],
  abilities: [{ id: 'primeiro-socorros' }, { id: 'inabalavel' }, { id: 'afinidade', target: 'impulso' }],
  items: [{ id: 'kit', name: 'Kit', description: '', kind: 'kit', prepared: true, equipped: false, quantity: 1, spaces: 1 }],
})

for (const [situacao, sheet] of [['vazia', undefined], ['cheia', cheia()]] as const)
  test(`cada etapa cabe na tela: ficha ${situacao}`, async ({ page, api }, info) => {
    const ficha = await api.draft(sheet)
    await abrir(page, ficha.id, 7)
    for (const n of [1, 2, 3, 4]) {
      await placa(page, n).click()
      await expect(titulo(page, NOMES[n - 1])).toBeVisible()
      await medir(page, info.project.name, `etapa-${n}-${situacao}`)
      // O texto de cada aspecto tem um tamanho.
      if (n === 2 && situacao === 'cheia') for (const nome of ['Combate', 'Criação', 'Introspecção', 'Manipulação', 'Adaptação']) {
        await page.getByRole('button', { name: new RegExp(`^${nome}, \\d`) }).click()
        await medir(page, info.project.name, 'aspecto-' + nome)
      }
    }
  })

test('do zero à quarta etapa: tudo é gravado ao mudar e o trilho acompanha', async ({ page, api }, info) => {
  const largo = info.project.name === 'desktop'
  const ficha = await api.draft()
  await page.goto('/ficha/' + ficha.id)
  await expect(titulo(page, 'Perfil')).toBeVisible({ timeout: 40_000 })
  await expect(placa(page, 1)).toHaveAccessibleName('1. Perfil, falta 1')
  await expect(placa(page, 2)).toHaveAccessibleName(/a fazer$/)
  await expect(page.getByRole('button', { name: 'Voltar', exact: true })).toBeDisabled()
  await page.getByLabel('Nome', { exact: true }).fill('Vento')
  await page.getByLabel('Motivação').fill('Encontrar quem sumiu.')
  await page.getByLabel('Descrição').fill('Fala pouco.')
  await expect(placa(page, 1)).toHaveAccessibleName('1. Perfil, completa')
  await expect.poll(() => gravada(api, ficha)).toMatchObject({ name: 'Vento', motivation: 'Encontrar quem sumiu.' })
  await expect(page.getByText('Texto salvo')).toBeVisible()

  await page.getByRole('button', { name: 'Continuar para Atributos e aspectos' }).click()
  await expect(titulo(page, 'Atributos e aspectos')).toBeVisible()
  await expect(placa(page, 2)).toHaveAccessibleName(/falta 3$/)
  for (const nome of ['Vigor', 'Vigor', 'Destreza', 'Destreza']) await page.getByRole('button', { name: 'Somar 1 em ' + nome }).click()
  await page.getByRole('button', { name: 'Usar Vigor na Sobrecarga' }).click()
  for (const [nome, pontos] of [['Combate', 2], ['Defesa', 2], ['Introspecção', 1]] as const) {
    // O primeiro já vem escolhido, e tocar de novo o solta.
    if (nome !== 'Combate') await page.getByRole('button', { name: new RegExp(`^${nome}, 0`) }).click()
    for (let i = 0; i < pontos; i++) await page.getByRole('button', { name: 'Aumentar ' + nome }).click()
  }
  await expect(placa(page, 2)).toHaveAccessibleName(/completa$/)
  await page.getByRole('button', { name: 'Ver as contas' }).click()
  await expect(popup(page, 'De onde vêm os números')).toContainText('4 × Vigor')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'O que cada atributo define' }).click()
  await medir(page, info.project.name, 'define')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Perícias e habilidades' }).click()
  await expect(popup(page, /^Introspecção/)).toBeVisible()
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Continuar para Perícias' }).click()
  for (const nome of ['Luta', 'Reflexos', 'Atletismo', 'Resistência', 'Pontaria', 'Conjuração', 'Percepção', 'Artes'])
    await page.getByRole('button', { name: nome, exact: true }).click()
  for (const nome of ['Luta', 'Reflexos']) await page.getByRole('button', { name: new RegExp(`(Aumentar|Subir).*${nome}`) }).click()
  await expect(placa(page, 3)).toHaveAccessibleName(/completa$/)

  await page.getByRole('button', { name: 'Continuar para Habilidades' }).click()
  for (const nome of ['Bloqueio Firme', 'Esquiva Instintiva', 'Versatilidade']) {
    await page.getByRole('button', { name: new RegExp(largo ? `^${nome}, nível` : nome) }).first().click()
    await page.getByRole('button', { name: 'Aprender ' + nome }).click()
  }
  await expect(placa(page, 4)).toHaveAccessibleName(/completa$/)
  await page.getByRole('button', { name: 'Retirar Versatilidade' }).click()
  await expect(placa(page, 4)).toHaveAccessibleName(/falta 1$/)
  await salvo(page)
  await expect.poll(() => gravada(api, ficha)).toMatchObject({
    attributes: { vigor: 3, destreza: 3 }, overloadAttribute: 'vigor', aspects: { combate: 2, defesa: 2, introspeccao: 1 },
    abilities: [{ id: 'bloqueio-firme' }, { id: 'esquiva-instintiva' }],
  })
  expect((await gravada(api, ficha)).skills).toHaveLength(8)
  expect((await api.get(ficha.id)).active).toBe(false)
})

test('o rascunho reabre onde parou, e dá para ir a qualquer etapa', async ({ page, api }) => {
  const ficha = await api.draft(cheia('Samira'))
  await abrir(page, ficha.id, 1)
  await placa(page, 3).click()
  await expect(titulo(page, 'Perícias')).toBeVisible()
  await expect.poll(() => etapaGuardada(api, ficha)).toBe(3)
  await page.getByRole('button', { name: 'Voltar para Atributos e aspectos' }).click()
  await expect(titulo(page, 'Atributos e aspectos')).toBeVisible()
  // O que já foi preenchido continua marcado, mesmo ao reabrir numa etapa anterior.
  await expect(placa(page, 4)).toHaveAccessibleName(/completa$/)
  await page.goBack()
  await expect(titulo(page, 'Perícias')).toBeVisible()
  await expect.poll(() => etapaGuardada(api, ficha)).toBe(3)
  await page.getByRole('link', { name: 'Personagens' }).click()
  await expect(titulo(page, 'Personagens')).toBeVisible()
  await page.goto('/ficha/' + ficha.id)
  await expect(titulo(page, 'Perícias')).toBeVisible({ timeout: 40_000 })
  await expect(placa(page, 4)).toHaveAccessibleName(/completa$/)
})

test('pendências por etapa levam ao lugar certo', async ({ page, api }, info) => {
  const ficha = await api.draft({ ...cheia('Samira'), name: '', abilities: [{ id: 'inabalavel' }] })
  await abrir(page, ficha.id, 2)
  await page.getByRole('button', { name: '2 pendências' }).click()
  await expect(popup(page, 'Pendências')).toContainText('Escolha três habilidades.')
  await medir(page, info.project.name, 'pendencias')
  await popup(page, 'Pendências').getByRole('button', { name: 'Ir para Habilidades' }).click()
  await expect(titulo(page, 'Habilidades')).toBeVisible()
  await expect(popup(page, 'Pendências')).toBeHidden()
})

test('sem rede, recusa e conflito: a mudança não se perde', async ({ page, api, guard }, info) => {
  guard.allow(/ERR_FAILED|status of (400|409)/)
  const ficha = await api.draft(cheia('Samira'))
  await abrir(page, ficha.id, 2)
  const pedido = `**/api/characters/${ficha.id}`
  let resposta: 'recusa' | 'queda' = 'recusa'
  await page.route(pedido, rota => rota.request().method() !== 'PATCH' ? rota.continue()
    : resposta === 'queda' ? rota.abort() : rota.fulfill({ status: 400, json: { message: 'Dados inválidos.' } }))
  await page.getByRole('button', { name: 'Tirar 1 de Vigor' }).click()
  await expect(aviso(page, 'Não salvou. Dados inválidos.')).toBeVisible()
  await medir(page, info.project.name, 'recusada')
  resposta = 'queda'
  await page.getByRole('button', { name: 'Tentar novamente' }).click()
  await expect(aviso(page, 'Sem conexão. 1 alteração pendente, no aparelho.')).toBeVisible()
  await medir(page, info.project.name, 'sem-rede')
  // Enquanto isso, outro aparelho mudou o rascunho.
  const agora = await api.get(ficha.id)
  await api.call('PATCH', '/characters/' + ficha.id, { revision: agora.revision, operationId: crypto.randomUUID(), sheet: { ...agora.sheet, squad: 'Corvos' } })
  await page.unroute(pedido)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(page.getByRole('button', { name: 'Manter a minha versão' })).toBeVisible()
  await expect(trilho(page)).toBeHidden()
  await medir(page, info.project.name, 'conflito')
  await page.getByRole('button', { name: 'Manter a minha versão' }).click()
  await popup(page, 'Manter a minha versão?').getByRole('button', { name: 'Manter a minha' }).click()
  await expect.poll(async () => (await gravada(api, ficha)).attributes.vigor).toBe(2)
  await expect(trilho(page)).toBeVisible()
})

test('se não abrir, explica e tenta de novo', async ({ page, api, guard }, info) => {
  guard.allow(/status of 500/)
  const ficha = await api.draft()
  const pedido = `**/api/characters/${ficha.id}`
  await page.route(pedido, rota => rota.fulfill({ status: 500, json: { message: 'O servidor não respondeu.' } }))
  await page.goto(`/ficha/${ficha.id}/criacao?etapa=2`)
  await expect(alerts(page).first()).toBeAttached({ timeout: 40_000 })
  await medir(page, info.project.name, 'nao-abriu')
  await page.unroute(pedido)
  await page.getByRole('button', { name: /Tentar/ }).click()
  await expect(titulo(page, 'Atributos e aspectos')).toBeVisible()
})
