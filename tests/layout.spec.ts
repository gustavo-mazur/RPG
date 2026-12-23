import type { Page } from '@playwright/test'
import { alerts, createAccount, expect, guestContext, openFicha, saved, test } from './support/fixtures'
import { recruit, type SheetJson } from './support/sheets'

const widths = [390, 320]
const tabs = ['Resumo', 'Testes', 'Combate', 'Essência', 'Mochila', 'Perfil', 'Anotações']
// Quem abre o link de leitura não recebe as anotações.
const readerTabs = tabs.filter(name => name !== 'Anotações')
const steps = ['Perfil', 'Atributos e aspectos', 'Perícias', 'Habilidades', 'Essência e cartas', 'Equipamentos', 'Revisão']

/** Ficha recheada de itens, condições e textos longos, para forçar quebras de linha. */
function crowded(): SheetJson {
  const sheet = recruit('Personagem de Nome Bem Comprido')
  return {
    ...sheet, motivation: 'Proteger a esquadra inteira, custe o que custar, mesmo diante de ordens contraditórias dos superiores. '.repeat(3),
    squad: 'Esquadrão Contraordem Subterrânea',
    items: [
      { id: 'fuzil', name: 'Fuzil de assalto de precisão com mira telescópica', description: 'Arma principal. '.repeat(10), kind: 'weapon',
        prepared: true, equipped: true, quantity: 1, spaces: 2, melee: false, skill: 'pontaria', attribute: 'destreza',
        damage: '2d10+4', critical: '19-20 x3', damageType: 'Perfurante e balístico', range: 'Extremo (20 m)', category: 'Arma de fogo pesada' },
      { id: 'faca', name: 'Faca de combate', description: '', kind: 'weapon', prepared: true, equipped: true, quantity: 1,
        spaces: 1, melee: true, skill: 'luta', attribute: 'forca', damage: '1d6', critical: '20 x2', damageType: 'Cortante', range: 'Toque' },
      { id: 'colete', name: 'Colete balístico reforçado de segunda geração', description: '', kind: 'armor', prepared: false, equipped: true,
        quantity: 1, spaces: 3, defense: 2, penalty: 1, penaltyTarget: 'reflexos' },
      { id: 'escudo', name: 'Escudo', description: '', kind: 'shield', prepared: false, equipped: false, quantity: 1, spaces: 2, defense: 1 },
      { id: 'kit', name: 'Kit de primeiros socorros', description: '', kind: 'kit', prepared: false, equipped: false, quantity: 3, spaces: 0.5 },
    ],
    implants: [{ id: 'olho', name: 'Implante ocular de espectro ampliado', description: 'Visão térmica e noturna. '.repeat(6), cybernetic: true, days: 9, installed: true }],
    conditions: [{ id: 'atordoado', name: 'Atordoado pela explosão', description: 'Efeito de teste', origin: 'Granada de fragmentação', target: 'defense', value: -2, duration: 'round', remaining: 2 }],
    adjustments: [{ target: 'defense', value: 1, reason: 'Posição elevada concedida pelo mestre' }],
    proficiencies: ['Armas de fogo pesadas', 'Armaduras leves e médias'], capacity: 12, money: 1234.5, defenseModifier: 3,
  }
}

/** Retorna null se a página cabe na largura; senão, uma descrição do que estourou. */
async function overflow(page: Page, width: number) {
  await page.waitForFunction(() => [...document.images].every(img => img.complete))
  return page.evaluate(w => {
    const root = document.documentElement
    const wide = [...document.querySelectorAll('body *')].filter(element => {
      const box = element.getBoundingClientRect()
      return box.width > 0 && (box.right > w + 1 || box.left < -1)
    }).slice(0, 4).map(element => `${element.tagName.toLowerCase()}.${String((element as HTMLElement).className).slice(0, 40)} → ${Math.round(element.getBoundingClientRect().right)}px`)
    const bad = root.scrollWidth > w || document.body.scrollWidth > w || window.innerWidth !== w
    return bad ? { scrollWidth: root.scrollWidth, body: document.body.scrollWidth, innerWidth: window.innerWidth, wide } : null
  }, width)
}
const openDetails = (page: Page) => page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true }))

// Controle negativo: se o detector não enxergasse um excesso, todos os testes abaixo passariam à toa.
test('o detector de rolagem horizontal enxerga um elemento largo demais', async ({ page, api }) => {
  const ficha = await api.draft()
  await openFicha(page, ficha.id)
  expect(await overflow(page, 390)).toBeNull()
  await page.evaluate(() => {
    const wide = document.createElement('div')
    wide.style.cssText = 'width:520px;height:10px;background:red'
    document.body.append(wide)
  })
  expect(await overflow(page, 390)).not.toBeNull()
})

for (const width of widths) {
  test.describe(`sem rolagem horizontal em ${width}px`, () => {
    test.setTimeout(120_000)

    test('entrada, cadastro, recuperação e lista de fichas', async ({ page, browser, playwright, baseURL, api }) => {
      await page.setViewportSize({ width, height: width === 320 ? 640 : 844 })
      const check = async (label: string) => expect.soft(await overflow(page, width), label).toBeNull()

      // Visitante: telas de entrada.
      const guest = await guestContext(browser)
      const visitor = await guest.newPage()
      await visitor.setViewportSize({ width, height: width === 320 ? 640 : 844 })
      await visitor.goto('/')
      await expect(visitor.getByRole('heading', { name: 'Entrar' })).toBeVisible()
      expect.soft(await overflow(visitor, width), 'entrar').toBeNull()
      await visitor.getByRole('button', { name: 'Esqueci a senha' }).tap()
      await expect(visitor.getByRole('heading', { name: 'Recuperar senha' })).toBeVisible()
      expect.soft(await overflow(visitor, width), 'recuperar senha').toBeNull()
      await visitor.getByRole('button', { name: 'Voltar para entrar' }).tap()
      await visitor.getByRole('button', { name: 'Criar conta' }).tap()
      await expect(visitor.getByRole('heading', { name: 'Criar conta' })).toBeVisible()
      // Mensagem de erro de validação também precisa caber.
      await visitor.getByRole('button', { name: 'Criar conta' }).tap()
      await expect(alerts(visitor)).toBeVisible()
      expect.soft(await overflow(visitor, width), 'criar conta com erro').toBeNull()
      await guest.close()

      // Biblioteca vazia, de outra conta.
      const vazia = await createAccount(playwright, baseURL!, 'vazia')
      const empty = await browser.newContext({ storageState: vazia.state })
      const emptyPage = await empty.newPage()
      await emptyPage.setViewportSize({ width, height: width === 320 ? 640 : 844 })
      await emptyPage.goto('/')
      await expect(emptyPage.getByRole('heading', { name: 'Seu primeiro recruta' })).toBeVisible()
      expect.soft(await overflow(emptyPage, width), 'biblioteca vazia').toBeNull()
      await empty.close()

      // Biblioteca com rascunho e ficha concluída, nome longo.
      await api.draft({ ...recruit('Rascunho com um nome muito muito longo para o cartão'), name: 'Rascunho com um nome muito muito longo para o cartão' })
      await api.ready(crowded())
      await page.goto('/')
      await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
      await expect(page.getByRole('button', { name: /Personagem de Nome Bem Comprido/ }).first()).toBeVisible()
      await check('biblioteca')
    })

    test('criação guiada, etapa por etapa', async ({ page, api }) => {
      await page.setViewportSize({ width, height: width === 320 ? 640 : 844 })
      const ficha = await api.draft(crowded())
      await openFicha(page, ficha.id)
      for (const name of steps) {
        await page.getByRole('button', { name, exact: true }).tap()
        await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
        await openDetails(page)
        expect.soft(await overflow(page, width), 'etapa ' + name).toBeNull()
      }
      // Explicação dos totais aberta.
      await page.getByRole('button', { name: /^Defesa / }).tap()
      await expect(page.getByRole('region', { name: 'Como foi calculado: Defesa' })).toBeVisible()
      expect.soft(await overflow(page, width), 'totais explicados').toBeNull()
    })

    test('ficha em jogo: abas, painéis abertos, menu e histórico', async ({ page, api }) => {
      await page.setViewportSize({ width, height: width === 320 ? 640 : 844 })
      const ficha = await api.ready(crowded())
      await api.act(ficha, { pe: 6 }, 'PE 8 → 6')
      await openFicha(page, ficha.id)
      const nav = page.getByRole('navigation', { name: 'Seções da ficha' })
      for (const name of tabs) {
        await nav.getByRole('button', { name, exact: true }).tap()
        await expect(nav.getByRole('button', { name, exact: true })).toHaveAttribute('aria-current', 'page')
        await openDetails(page)
        expect.soft(await overflow(page, width), 'aba ' + name).toBeNull()
      }

      // Painéis em edição.
      for (const [aba, name] of [['Resumo', 'Atributos'], ['Resumo', 'Aspectos'], ['Resumo', 'Habilidades'], ['Testes', 'Perícias']]) {
        await nav.getByRole('button', { name: aba, exact: true }).tap()
        await page.getByRole('button', { name: 'Editar ' + name, exact: true }).tap()
        await expect(page.getByRole('group', { name: 'Editando ' + name })).toBeVisible()
        await openDetails(page)
        expect.soft(await overflow(page, width), 'editando ' + name).toBeNull()
        await page.getByRole('button', { name: 'Cancelar', exact: true }).tap()
      }

      // Painel de alterar recurso.
      await nav.getByRole('button', { name: 'Resumo', exact: true }).tap()
      await page.getByRole('button', { name: /Pontos de Esforço/ }).tap()
      await expect(page.getByRole('heading', { name: 'Alterar PE' })).toBeVisible()
      expect.soft(await overflow(page, width), 'alterar PE').toBeNull()

      // Rolagem com dados físicos preenchidos e ataque com arma.
      await nav.getByRole('button', { name: 'Testes', exact: true }).tap()
      await page.getByLabel('Buscar perícia').fill('Reflexos')
      await page.locator('summary').filter({ hasText: 'Reflexos' }).tap()
      await page.getByRole('button', { name: 'Dados físicos' }).tap()
      for (const [i, v] of ['12', '5', '3', '6'].entries()) await page.getByLabel('Dado ' + (i + 1)).fill(v)
      await expect(page.getByRole('heading', { name: /^Resultado · \d+/ })).toBeVisible()
      expect.soft(await overflow(page, width), 'rolagem com dados').toBeNull()
      await nav.getByRole('button', { name: 'Combate', exact: true }).tap()
      await page.locator('summary').filter({ hasText: 'Fuzil de assalto' }).tap()
      await page.getByRole('button', { name: 'Dados físicos' }).tap()
      expect.soft(await overflow(page, width), 'ataque com arma').toBeNull()

      // Conjuração aberta.
      await nav.getByRole('button', { name: 'Essência', exact: true }).tap()
      await page.locator('summary').filter({ hasText: 'Vendaval' }).tap()
      await page.getByRole('button', { name: 'Conjurar', exact: true }).tap()
      await page.getByLabel('Impulso · 2 PE').check()
      expect.soft(await overflow(page, width), 'conjuração').toBeNull()

      // Menu: link de leitura e histórico.
      await page.getByRole('button', { name: 'Menu da ficha' }).tap()
      await page.getByRole('button', { name: 'Gerar link de leitura' }).tap()
      await expect(page.getByLabel('Link de leitura')).toBeVisible()
      expect.soft(await overflow(page, width), 'menu da ficha').toBeNull()
    })

    test('leitura do mestre e tela de erro de ficha alheia', async ({ page, browser, api, guard }) => {
      guard.allow(/status of 404[^[]*\[[^\]]*\/api\//)
      const ficha = await api.ready(crowded())
      const { token } = await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})
      const guest = await guestContext(browser)
      const mestre = await guest.newPage()
      guard.attach(mestre)
      await mestre.setViewportSize({ width, height: width === 320 ? 640 : 844 })
      await mestre.goto('/#ler=' + token)
      await expect(mestre.getByText('Somente leitura')).toBeVisible()
      for (const name of readerTabs) {
        await mestre.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name, exact: true }).tap()
        await openDetails(mestre)
        expect.soft(await overflow(mestre, width), 'leitura · ' + name).toBeNull()
      }
      await mestre.goto('/#ler=' + 'b'.repeat(43))
      await expect(mestre.getByText('Link inválido ou revogado.')).toBeVisible()
      expect.soft(await overflow(mestre, width), 'link revogado').toBeNull()
      await guest.close()

      await page.setViewportSize({ width, height: width === 320 ? 640 : 844 })
      await page.goto('/#ficha=' + ficha.id.replace(/.$/, c => (c === '0' ? '1' : '0')))
      await expect(alerts(page)).toHaveText('Personagem não encontrado.')
      expect.soft(await overflow(page, width), 'ficha inexistente').toBeNull()
      await page.goto('/#ficha=' + ficha.id)
      await expect(saved(page)).toBeVisible()
    })
  })
}
