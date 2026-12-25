import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { alerts, expect, test, type Api, type Ficha } from './support/fixtures'
import { sobra } from './support/medida'
import { recruit, type SheetJson } from './support/sheets'

/**
 * A aba Personagem nova, no computador (1919 × 909) e no celular (390 × 844).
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
const aviso = (page: Page, texto: string | RegExp) => alerts(page).filter({ hasText: texto })
const botao = (page: Page, nome: string) => page.getByRole('button', { name: nome, exact: true })
const edicao = (page: Page) => page.getByRole('region', { name: 'Editando personagem' })
const fechar = async (page: Page, nome: string) => {
  await popup(page, nome).getByRole('button', { name: 'Fechar' }).click()
  await expect(popup(page, nome)).toBeHidden()
}

async function abrir(page: Page, id: string) {
  await page.goto(`/ficha/${id}?aba=personagem`, { timeout: 60_000 })
  await expect(titulo(page, 'Personagem')).toBeVisible({ timeout: 40_000 })
}
async function editar(page: Page) {
  await botao(page, 'Editar personagem').click()
  await expect(edicao(page)).toBeVisible()
}

/** Nada passa da janela, e no computador nenhuma lista da aba precisa rolar nem invade a vizinha. */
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
    const nomeDe = (e: Element) => e.className + ' “' + (e.textContent ?? '').trim().slice(0, 40) + '”'
    const visiveis = (seletor: string) => [...document.querySelectorAll(seletor)].filter(e => e.getBoundingClientRect().width > 1)
    const achados: string[] = []
    for (const e of visiveis(comPopup ? 'dialog[open] *' : '.conta-topo > *, .personagem-acoes *, .personagem *, .personagem-edicao *')) {
      const c = e.getBoundingClientRect()
      if (c.height > 1 && (c.left < -1 || c.right > innerWidth + 1) && !e.closest('.dv-roda-peca') && !e.matches('.dv-nivel')) achados.push('fora da janela: ' + nomeDe(e))
    }
    if (comPopup) return achados.slice(0, 6)
    for (const e of visiveis('.conta-resumo ~ .conta-resumo b')) if (e.scrollWidth > e.clientWidth + 1) achados.push('total cortado: ' + nomeDe(e))
    const rolam = visiveis('.personagem .dv-rola, .personagem-edicao .dv-rola').filter(e => e.scrollHeight > e.clientHeight + 1)
    if (!celular) achados.push(...rolam.map(e => `rola por dentro (${e.scrollHeight} em ${e.clientHeight}): ` + nomeDe(e)))
    // Partes irmãs da tela não se cobrem.
    const partes = visiveis('.personagem > *, .personagem-lado > *, .personagem-pericias > *').filter(e => !e.matches('dialog, .personagem-lado'))
    for (const [i, a] of partes.entries()) for (const b of partes.slice(i + 1)) {
      if (a.contains(b) || b.contains(a)) continue
      const p = a.getBoundingClientRect(), q = b.getBoundingClientRect()
      const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
      if (x > 2 && y > 2) achados.push(`sobrepostas em ${Math.round(x)} × ${Math.round(y)}: ${nomeDe(a)} / ${nomeDe(b)}`)
    }
    // O conteúdo não passa da caixa que o contém.
    for (const e of visiveis('.personagem .dv-painel-miolo, .personagem-edicao .dv-painel-miolo, .personagem-distribuir, .personagem-pericias > div')) {
      const caixa = e.getBoundingClientRect(), fim = Math.max(-Infinity, ...[...e.children].map(f => f.getBoundingClientRect().bottom))
      if (fim > caixa.bottom + 2) achados.push(`passa ${Math.round(fim - caixa.bottom)} px da caixa: ` + nomeDe(e))
    }
    // Texto ao lado da roda não encosta na placa.
    const placa = visiveis('.dv-roda-arranjo[data-placa=aberta] .dv-roda-chapa')[0]?.getBoundingClientRect()
    if (placa) for (const e of visiveis('.personagem-roda-alto, .personagem-roda-baixo')) {
      const c = e.getBoundingClientRect()
      if (c.bottom > placa.top + 1 && c.top < placa.bottom - 1) achados.push('encosta na placa da roda: ' + nomeDe(e))
    }
    return achados.slice(0, 8)
  }, { comPopup, celular })
  expect.soft(defeitos, nome).toEqual([])
}

/** Três habilidades de texto longo, uma delas com vínculo, e ajustes em vigor. */
const cheia = (nome = LONGO): SheetJson => ({
  ...recruit(nome), squad: 'Esquadrão das Sombras Permanentes', rank: 'Recruta',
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

const gravada = async (api: Api, ficha: Ficha) => (await api.get(ficha.id)).sheet

test('leitura: cabe tudo, com nome longo, e cada parte se explica', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await api.ready(cheia())
  await abrir(page, ficha.id)
  await expect(page.getByRole('heading', { level: 2, name: LONGO })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Habilidades aprendidas' }).getByRole('listitem')).toHaveCount(3)
  await expect(page.getByText('Vinculada a Impulso.')).toBeVisible()
  await medir(page, projeto, 'leitura')

  await page.getByRole('button', { name: /^Vigor 3/ }).click()
  await expect(popup(page, 'Vigor')).toContainText('robustez física')
  await medir(page, projeto, 'explica-atributo')
  await fechar(page, 'Vigor')
  await page.getByRole('button', { name: /^Medicina/ }).click()
  await expect(popup(page, 'Medicina')).toContainText('Defesa, Manipulação')
  await medir(page, projeto, 'explica-pericia')
  await fechar(page, 'Medicina')
  await page.getByRole('button', { name: /^Introspecção, 2/ }).click()
  await botao(page, 'Sobre Introspecção').click()
  await expect(popup(page, 'Introspecção').getByRole('button', { name: /Afinidade/ })).toBeVisible()
  await medir(page, projeto, 'explica-aspecto')
  await fechar(page, 'Introspecção')
  await botao(page, 'Ver as contas').click()
  await expect(popup(page, 'De onde vêm os números')).toContainText('4 × Vigor')
  await medir(page, projeto, 'contas')
})

test('editar tudo e salvar junto: uma ação no histórico, e Desfazer traz tudo de volta', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await api.ready(recruit('Nivaldo'))
  const machucada = await api.act(ficha, { pv: 12 }, 'PV 17 → 12')
  await abrir(page, ficha.id)
  await editar(page)
  await expect(botao(page, 'Salvar')).toBeDisabled()
  await medir(page, projeto, 'edicao')

  // Atributos: tirar de Vigor libera um ponto, que vai para a Cognição e abre uma vaga livre.
  await page.getByRole('button', { name: 'Tirar 1 de Vigor' }).click()
  await expect(page.getByRole('status', { name: 'Pontos livres: 1' })).toBeVisible()
  await expect(page.getByText('PV máx. 17 → 13')).toBeVisible()
  await page.getByRole('button', { name: 'Somar 1 em Cognição' }).click()
  await page.getByRole('button', { name: 'Usar Brio na Sobrecarga' }).click()
  await expect(edicao(page).getByRole('button', { name: '+ Vaga: Livres' })).toBeVisible()
  // Aspectos: um ponto de Introspecção vai para Criação.
  await page.getByRole('button', { name: /^Introspecção, 1/ }).click()
  await page.getByRole('button', { name: 'Diminuir Introspecção' }).click()
  await expect(page.getByText('Pontos livres: 1, até 2 por aspecto')).toBeVisible()
  await medir(page, projeto, 'edicao-empate')
  await page.getByRole('button', { name: /^Criação, 0/ }).click()
  await page.getByRole('button', { name: 'Aumentar Criação' }).click()
  await expect(page.getByText('Pontos livres: 0, até 2 por aspecto')).toBeVisible()
  // Perícias, no popup com busca.
  await botao(page, 'Escolher perícias').click()
  const pericias = popup(page, 'Escolher perícias')
  await medir(page, projeto, 'escolher-pericias')
  await pericias.getByLabel('Buscar perícia').fill('engenh')
  await pericias.getByRole('button', { name: 'Engenharia', exact: true }).click()
  await expect(pericias.getByRole('button', { name: 'Engenharia, treinada' })).toBeVisible()
  await fechar(page, 'Escolher perícias')
  // Habilidades: retirar uma e aprender outra.
  await page.getByRole('button', { name: 'Retirar Versatilidade' }).click()
  await botao(page, 'Escolher habilidade').click()
  const habilidades = popup(page, 'Escolher habilidade')
  await medir(page, projeto, 'escolher-habilidade')
  await habilidades.getByLabel('Buscar habilidade').fill('guardiao')
  await habilidades.getByRole('button', { name: /Guardião/ }).first().click()
  await habilidades.getByRole('button', { name: 'Aprender Guardião' }).click()
  await expect(habilidades.getByText('3 de 3.')).toBeVisible()
  await fechar(page, 'Escolher habilidade')
  await medir(page, projeto, 'edicao-mudada')

  // Nada foi gravado até aqui.
  expect((await api.get(ficha.id)).revision).toBe(machucada.revision)
  await botao(page, 'Salvar').click()
  await expect(edicao(page)).toBeHidden()
  await expect.poll(() => gravada(api, ficha)).toMatchObject({
    attributes: { vigor: 2, cognicao: 2 }, overloadAttribute: 'brio', aspects: { introspeccao: 0, criacao: 1 }, pv: 8,
    abilities: [{ id: 'bloqueio-firme' }, { id: 'esquiva-instintiva' }, { id: 'guardiao' }],
  })
  expect((await gravada(api, ficha)).skills.map((s: { id: string }) => s.id)).toContain('engenharia')
  expect((await api.history(ficha.id))[0]).toMatchObject({ action: 'Personagem editado', canUndo: true })
  await page.getByRole('banner').getByRole('button', { name: 'Desfazer' }).click()
  await popup(page, 'Desfazer?').getByRole('button', { name: 'Desfazer' }).click()
  await expect.poll(() => gravada(api, ficha)).toMatchObject({ attributes: { vigor: 3, cognicao: 1 }, aspects: { introspeccao: 1, criacao: 0 }, pv: 12 })
})

test('cancelar descarta, e a ficha cheia cabe em edição', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await api.ready(cheia())
  await abrir(page, ficha.id)
  await editar(page)
  await medir(page, projeto, 'edicao-cheia')
  await page.getByRole('button', { name: 'Vincular Afinidade: Impulso' }).click()
  await expect(popup(page, 'Escolher carta').getByText('Impulso')).toBeVisible()
  await medir(page, projeto, 'escolher-carta')
  await popup(page, 'Escolher carta').getByRole('button', { name: 'Cancelar' }).click()
  await expect(popup(page, 'Escolher carta')).toBeHidden()
  // A Cognição menor deixa duas perícias sem vaga: elas ficam, em alerta.
  await page.getByRole('button', { name: 'Tirar 1 de Cognição' }).click()
  await page.getByRole('button', { name: 'Tirar 1 de Cognição' }).click()
  // A Defesa, a mais alta, já vem escolhida na roda.
  await page.getByRole('button', { name: 'Diminuir Defesa' }).click()
  await expect(edicao(page).getByText('Aspecto insuficiente para Inabalável.')).toBeVisible()
  await medir(page, projeto, 'edicao-com-faltas')
  // Um texto aberto não empurra nada para fora.
  await edicao(page).getByRole('button', { name: 'Primeiro Socorros', exact: true }).click()
  await expect(edicao(page).getByText('Você consegue tratar ferimentos')).toBeVisible()
  await page.waitForTimeout(300)
  const { baixo } = await sobra(page)
  if (projeto !== 'celular') expect(baixo).toBeNull()
  await botao(page, 'Cancelar').click()
  await expect(edicao(page)).toBeHidden()
  await expect(botao(page, 'Editar personagem')).toBeFocused()
  expect((await api.get(ficha.id)).revision).toBe(ficha.revision)
  await editar(page)
  await expect(botao(page, 'Salvar')).toBeDisabled()
})

test('ficha vazia de escolhas: vagas à vista, e tudo zerado cabe', async ({ page, api }, info) => {
  const projeto = info.project.name
  const ficha = await api.ready(recruit('Nivaldo'))
  await api.call('POST', `/characters/${ficha.id}/actions`, {
    revision: ficha.revision, operationId: crypto.randomUUID(), action: 'Personagem editado', section: 'character',
    sheet: { ...ficha.sheet, skills: [], abilities: [], aspects: Object.fromEntries(Object.keys(ficha.sheet.aspects).map(id => [id, 0])), chosenAspects: [] },
  })
  await abrir(page, ficha.id)
  await medir(page, projeto, 'leitura-vazia')
  await editar(page)
  await expect(edicao(page).getByRole('button', { name: /^\+ Vaga: / })).toHaveCount(8)
  await page.getByRole('group', { name: 'Desempate dos aspectos de treinamento' }).getByRole('button', { name: 'Criação' }).click()
  await expect(edicao(page).getByText('escolha mais 2')).toBeVisible()
  await medir(page, projeto, 'edicao-vazia')
})

test('recusada pelo servidor: a edição reabre como estava', async ({ page, api, guard }, info) => {
  guard.allow(/status of 400/)
  const ficha = await api.ready(recruit(LONGO))
  await abrir(page, ficha.id)
  await editar(page)
  await page.getByRole('button', { name: 'Tirar 1 de Vigor' }).click()
  const pedido = `**/api/characters/${ficha.id}/actions`
  await page.route(pedido, rota => rota.request().method() === 'POST' ? rota.fulfill({ status: 400, json: { message: 'Dados inválidos.' } }) : rota.continue())
  await botao(page, 'Salvar').click()
  await expect(aviso(page, 'Não salvou. Dados inválidos.')).toBeVisible()
  await expect(edicao(page)).toBeVisible()
  await expect(page.getByText('PV máx. 17 → 13')).toBeVisible()
  await medir(page, info.project.name, 'recusada')
  await page.unroute(pedido)
  await botao(page, 'Salvar').click()
  await expect.poll(async () => (await gravada(api, ficha)).attributes.vigor).toBe(2)
  await expect(alerts(page)).toHaveCount(0)
})

test('sem rede e com conflito, a edição salva não se perde', async ({ page, api, guard }, info) => {
  guard.allow(/ERR_FAILED|status of 409/)
  const ficha = await api.ready(recruit('Nivaldo'))
  await abrir(page, ficha.id)
  await editar(page)
  await page.getByRole('button', { name: 'Tirar 1 de Vigor' }).click()
  const pedido = `**/api/characters/${ficha.id}/actions`
  await page.route(pedido, rota => rota.request().method() === 'POST' ? rota.abort() : rota.continue())
  await botao(page, 'Salvar').click()
  await expect(aviso(page, 'Sem conexão. 1 alteração pendente, no aparelho.')).toBeVisible()
  await medir(page, info.project.name, 'sem-rede')
  // Enquanto isso, outro aparelho mudou a ficha.
  await api.act(ficha, { pv: 9 }, 'PV 17 → 9')
  await page.unroute(pedido)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await botao(page, 'Manter a minha versão').click()
  await popup(page, 'Manter a minha versão?').getByRole('button', { name: 'Manter a minha' }).click()
  await expect.poll(async () => (await gravada(api, ficha)).attributes.vigor).toBe(2)
  await expect(botao(page, 'Editar personagem')).toBeEnabled()
})

test('com a edição aberta: outra aba avisa, voltar retoma e sair pergunta', async ({ page, api }) => {
  const ficha = await api.ready(recruit('Nivaldo'))
  await abrir(page, ficha.id)
  await editar(page)
  await page.getByRole('button', { name: 'Tirar 1 de Vigor' }).click()
  await page.getByRole('navigation', { name: 'Abas da ficha' }).getByRole('button', { name: 'Perfil' }).click()
  await expect(aviso(page, 'Há uma edição sem salvar em Personagem.')).toBeVisible()
  await aviso(page, 'Há uma edição').getByRole('button', { name: 'Ver' }).click()
  await expect(page.getByText('PV máx. 17 → 13')).toBeVisible()
  await page.getByRole('link', { name: 'Personagens' }).click()
  const pergunta = popup(page, 'Sair sem salvar?')
  await pergunta.getByRole('button', { name: 'Continuar aqui' }).click()
  await expect(edicao(page)).toBeVisible()
  await page.getByRole('link', { name: 'Personagens' }).click()
  await pergunta.getByRole('button', { name: 'Sair sem salvar' }).click()
  await expect(titulo(page, 'Personagens')).toBeVisible({ timeout: 40_000 })
  expect((await api.get(ficha.id)).revision).toBe(ficha.revision)
})
