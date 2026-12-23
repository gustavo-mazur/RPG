import type { Page } from '@playwright/test'
import { expect, openFicha, saved, test, totals } from './support/fixtures'
import { recruit } from './support/sheets'

const ability = (page: Page, name: string) =>
  page.locator('details').filter({ has: page.locator('summary').filter({ hasText: new RegExp('^' + name) }) })
const heading = (page: Page, name: string) => page.getByRole('heading', { level: 1, name })
const next = (page: Page) => page.getByRole('button', { name: 'Continuar' }).tap()
const previous = (page: Page) => page.getByRole('button', { name: 'Voltar' }).tap()
const raise = async (page: Page, name: string, times: number) => {
  for (let i = 0; i < times; i++) await page.getByRole('button', { name: 'Aumentar ' + name }).tap()
}
const balance = (page: Page, label: 'PV' | 'PE' | 'Defesa') =>
  page.locator('.se-totals').getByRole('button', { name: new RegExp('^' + label + ' ') })

test('criação guiada de um recruta, com correção de uma escolha e recarregamentos', async ({ page, api }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
  await page.getByRole('button', { name: 'Criar personagem' }).click()
  await expect(heading(page, 'Identidade')).toBeVisible()
  await expect(page.getByText('Etapa 1 / 7')).toBeVisible()
  await expect(saved(page)).toBeVisible()
  const id = new URL(page.url()).hash.replace('#ficha=', '')
  expect(id).toMatch(/^[0-9a-f-]{36}$/)

  await test.step('Etapa 1 · identidade', async () => {
    await page.getByLabel('Nome', { exact: true }).fill('Aurora')
    await page.getByLabel('Jogador').fill('Marina')
    await page.getByLabel('Motivação').fill('Proteger a esquadra.')
    await next(page)
  })

  await test.step('Etapa 2 · atributos, aspectos e Sobrecarga', async () => {
    await expect(heading(page, 'Atributos e aspectos')).toBeVisible()
    await expect(page.getByText('Restam 4').first()).toBeVisible()
    await raise(page, 'Força', 1)
    await raise(page, 'Destreza', 1)
    await raise(page, 'Vigor', 2)
    // Ser é calculado e não recebe pontos.
    await expect(page.getByRole('button', { name: 'Aumentar Ser' })).toHaveCount(0)
    await expect(page.getByText('Restam 0').first()).toBeVisible()
    // Sem pontos sobrando o botão para aumentar fica desabilitado.
    await expect(page.getByRole('button', { name: 'Aumentar Brio' })).toBeDisabled()
    await expect(page.getByText('PE calculados com o Ser: 2 + 2 × 2.')).toBeVisible()
    await page.getByLabel('Atributo de Sobrecarga').selectOption({ label: 'Vigor' })

    for (const [aspect, total] of [['Combate', 2], ['Defesa', 2], ['Adaptação', 1]] as const) {
      await page.locator('.se-wheel').getByRole('button', { name: new RegExp('^' + aspect + ' \\d') }).tap()
      const id = { Combate: 'combate', Defesa: 'defesa', Adaptação: 'adaptacao' }[aspect]
      const filled = page.locator(`.se-wheel g[data-aspect=${id}] [data-filled=true]`)
      // Cada ponto preenche exatamente um dos dois anéis do setor.
      await expect(page.locator(`.se-wheel g[data-aspect=${id}] [data-filled]`)).toHaveCount(2)
      await expect(filled).toHaveCount(0)
      for (let points = 1; points <= total; points++) {
        await raise(page, aspect, 1)
        await expect(filled).toHaveCount(points)
      }
      // Com o máximo de 2 pontos, ou sem saldo, não dá para aumentar mais.
      await expect(page.getByRole('button', { name: 'Aumentar ' + aspect })).toBeDisabled()
    }
    await expect(page.getByText('Restam 0')).toHaveCount(2)
    await expect(balance(page, 'PV')).toHaveText('PV 17')
    await expect(balance(page, 'PE')).toHaveText('PE 6')
    await expect(balance(page, 'Defesa')).toHaveText('Defesa 12')
    await next(page)
  })

  await test.step('Etapa 3 · perícias', async () => {
    await expect(heading(page, 'Perícias')).toBeVisible()
    await page.getByLabel('Escolher · Combate obrigatório').selectOption({ label: 'Luta' })
    await page.getByLabel('Escolher · Defesa obrigatória').selectOption({ label: 'Reflexos' })
    for (const nome of ['Atletismo', 'Resistência', 'Pontaria', 'Medicina', 'Percepção']) {
      await page.getByLabel('Escolher · Vagas de aspecto').selectOption({ label: nome })
    }
    await page.getByLabel('Escolher · Escolhas livres').selectOption({ label: 'Artes' })
    await page.getByLabel('Grau 2 em Luta').check()
    await page.getByLabel('Grau 2 em Reflexos').check()
    await expect(page.getByText('Selecionadas em grau 2: 2/2')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Perícias · 8 de 8' })).toBeVisible()
    await next(page)
  })

  await test.step('Etapa 4 · habilidades, com uma escolha errada', async () => {
    await expect(heading(page, 'Habilidades')).toBeVisible()
    for (const nome of ['Bloqueio Firme', 'Esquiva Instintiva', 'Artes Marciais']) {
      await ability(page, nome).locator('summary').click()
      await ability(page, nome).getByRole('button', { name: 'Aprender' }).click()
    }
    await expect(page.getByRole('heading', { name: 'Habilidades · 3 de 3' })).toBeVisible()
    await next(page)
    await expect(heading(page, 'Essência e cartas')).toBeVisible()
  })

  await test.step('Volta uma etapa e corrige a habilidade', async () => {
    await previous(page)
    await expect(heading(page, 'Habilidades')).toBeVisible()
    // A escolha anterior continua marcada depois de ir e voltar.
    await expect(page.getByRole('button', { name: 'Retirar Artes Marciais' })).toBeVisible()
    await page.getByRole('button', { name: 'Retirar Artes Marciais' }).click()
    await expect(page.getByRole('heading', { name: 'Habilidades · 2 de 3' })).toBeVisible()
    await ability(page, 'Limite Expandido').locator('summary').click()
    await ability(page, 'Limite Expandido').getByRole('button', { name: 'Aprender' }).click()
    await expect(page.getByRole('heading', { name: 'Habilidades · 3 de 3' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Retirar Limite Expandido' })).toBeVisible()
    await next(page)
  })

  await test.step('Etapa 5 · essência', async () => {
    await expect(heading(page, 'Essência e cartas')).toBeVisible()
    await page.getByLabel('Elemento ou conceito').fill('Ar')
    await page.getByLabel('Forma primária').fill('Onda')
    await page.getByLabel('Efeito primário').fill('Dano')
    await expect(saved(page)).toBeVisible()
  })

  await test.step('O rascunho sobrevive ao recarregamento', async () => {
    await page.reload()
    await expect(saved(page)).toBeVisible()
    await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Aurora')
    await expect(page.getByLabel('Jogador')).toHaveValue('Marina')
    await expect(page.getByLabel('Motivação')).toHaveValue('Proteger a esquadra.')
    await expect(balance(page, 'PV')).toHaveText('PV 17')
    await page.getByRole('button', { name: 'Essência e cartas' }).click()
    await expect(page.getByLabel('Elemento ou conceito')).toHaveValue('Ar')
    await page.getByRole('button', { name: 'Habilidades', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Habilidades · 3 de 3' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Retirar Limite Expandido' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Retirar Artes Marciais' })).toHaveCount(0)
  })

  await test.step('A lista mostra o rascunho', async () => {
    await page.getByRole('button', { name: 'Fichas' }).click()
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Aurora\s*Continuar criação/ })).toBeVisible()
    await page.getByRole('button', { name: /Aurora\s*Continuar criação/ }).click()
    await expect(saved(page)).toBeVisible()
  })

  await test.step('Etapas 6 e 7 · equipamentos e revisão', async () => {
    await page.getByRole('button', { name: 'Equipamentos' }).click()
    await expect(heading(page, 'Equipamentos')).toBeVisible()
    await page.getByRole('checkbox', { name: 'Armas de fogo' }).check()
    await page.getByRole('checkbox', { name: 'Armas brancas e de arremesso' }).check()
    await page.getByRole('button', { name: 'Revisão' }).click()
    await expect(heading(page, 'Revisão')).toBeVisible()
    await expect(page.getByText('Ao entrar em jogo, você começa com 17 PV, 6 PE e zero de Sobrecarga.')).toBeVisible()
    await expect(page.getByText('Defesa 12', { exact: false }).first()).toBeVisible()
    await expect(balance(page, 'PV')).toHaveText('PV 17')
    await expect(balance(page, 'PE')).toHaveText('PE 6')
    await expect(balance(page, 'Defesa')).toHaveText('Defesa 12')
    await page.getByRole('button', { name: 'Concluir criação' }).click()
  })

  await test.step('Ficha concluída', async () => {
    await expect(page.getByRole('navigation', { name: 'Seções da ficha' })).toBeVisible()
    await expect(heading(page, 'Aurora')).toBeVisible()
    await expect(saved(page)).toBeVisible()
    await expect(totals(page, 'PV')).toHaveText('PV 17/17')
    await expect(totals(page, 'PE')).toHaveText('PE 6/6')
    await expect(balance(page, 'Defesa')).toHaveText('Defesa 12')
    await expect(totals(page, 'Sobrecarga')).toHaveText(/^Sobrecarga 0\/\d+$/)
    const ficha = await api.get(id)
    expect(ficha.active).toBe(true)
    expect(ficha.sheet).toMatchObject({ pv: 17, pe: 6, overload: 0, name: 'Aurora' })
    expect(ficha.sheet.attributes).toEqual({ forca: 2, destreza: 2, vigor: 3, cognicao: 1, brio: 1, ser: 2 })
    expect(ficha.sheet.abilities.map((a: { id: string }) => a.id).sort())
      .toEqual(['bloqueio-firme', 'esquiva-instintiva', 'limite-expandido'])
  })

  await test.step('A ficha concluída sobrevive ao recarregamento', async () => {
    await page.reload()
    await expect(saved(page)).toBeVisible()
    await expect(heading(page, 'Aurora')).toBeVisible()
    await expect(totals(page, 'PV')).toHaveText('PV 17/17')
    await expect(totals(page, 'PE')).toHaveText('PE 6/6')
    await expect(page.getByRole('navigation', { name: 'Seções da ficha' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Concluir criação' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Fichas' }).click()
    await expect(page.getByRole('button', { name: /Aurora\s*PV 17\s*·\s*PE 6\s*·\s*Sobrecarga 0/ })).toBeVisible()
  })
})

test('o botão de concluir só aparece habilitado com a ficha válida', async ({ page, api }) => {
  const ficha = await api.draft()
  await openFicha(page, ficha.id)
  await page.getByRole('button', { name: 'Revisão' }).click()
  await expect(page.getByRole('button', { name: 'Concluir criação' })).toBeDisabled()
  await expect(page.getByText('Informe o nome do personagem.')).toBeVisible()
  await expect(page.getByText('Distribua exatamente 4 pontos de atributo.')).toBeVisible()
})

test('o Ser acompanha os outros atributos, e um rascunho com pontos a mais pode ser corrigido', async ({ page, api }) => {
  const old = recruit()
  old.attributes = { forca: 3, destreza: 1, vigor: 1, cognicao: 3, brio: 2, ser: 1 }
  const ficha = await api.draft(old)
  await page.goto('/#ficha=' + ficha.id)
  await page.getByRole('navigation', { name: 'Etapas de criação' }).getByRole('button').nth(1).tap()
  const ser = page.locator('.se-attr[title=Ser] .caixa')
  await expect(ser).toHaveText('3')
  await expect(page.getByText('Há 1 ponto(s) de atributo a mais que os 4 disponíveis.')).toBeVisible()
  await page.getByRole('button', { name: 'Diminuir Cognição' }).tap()
  await expect(page.getByText('ponto(s) de atributo a mais')).toHaveCount(0)
  await page.getByRole('button', { name: 'Diminuir Cognição' }).tap()
  await page.getByRole('button', { name: 'Diminuir Brio' }).tap()
  await expect(ser).toHaveText('2')
  await expect.poll(async () => (await api.get(ficha.id)).sheet.attributes)
    .toEqual({ forca: 3, destreza: 1, vigor: 1, cognicao: 1, brio: 1, ser: 2 })
})

test('um rascunho da regra antiga de aspectos avisa o excesso e pode ser corrigido', async ({ page, api }) => {
  const old = recruit()
  old.aspects = { ...old.aspects, combate: 3, defesa: 2, introspeccao: 1 }
  const ficha = await api.draft(old)
  await page.goto('/#ficha=' + ficha.id)
  await page.getByRole('navigation', { name: 'Etapas de criação' }).getByRole('button').nth(1).tap()
  await expect(page.getByText('Há 1 ponto(s) a mais que os 5 disponíveis.')).toBeVisible()
  await expect(page.getByText('Combate passa do máximo de 2 pontos no nível 1.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Aumentar Combate' })).toBeDisabled()
  await page.getByRole('button', { name: 'Diminuir Combate' }).tap()
  await expect(page.getByText('Há 1 ponto(s) a mais')).toHaveCount(0)
  await expect(page.getByText('Combate passa do máximo')).toHaveCount(0)
  await expect.poll(async () => (await api.get(ficha.id)).sheet.aspects.combate).toBe(2)
})

test('transporta até o dobro da Introspecção em cartas', async ({ page, api }) => {
  const sheet = recruit()
  const extra = (id: string) => ({ ...sheet.cards[0], id, name: id, known: false })
  const ready = await api.ready({ ...sheet, cards: [...sheet.cards, extra('Eco')] })
  await openFicha(page, ready.id)
  await page.getByRole('navigation', { name: 'Seções da ficha' }).getByRole('button', { name: 'Essência', exact: true }).tap()
  await expect(page.getByText('1/1 conhecidas · 2/2 transportadas')).toBeVisible()

  const over = await api.draft({ ...sheet, cards: [...sheet.cards, extra('Eco'), extra('Pulso')] })
  const refused = await api.call<{ issues: string[] }>('POST', `/characters/${over.id}/complete`,
    { revision: over.revision, operationId: crypto.randomUUID() }, 400)
  expect(refused.issues).toEqual(['O número de cartas transportadas supera o dobro da Introspecção.'])
})
