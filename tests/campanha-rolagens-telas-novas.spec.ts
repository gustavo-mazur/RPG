import type { Page } from '@playwright/test'
import { abrirJogar as abrir, campanha, foto, pessoas, rolar, tamanho, type Jogador } from './support/campanha'
import { expect, test } from './support/fixtures'
import { sobra } from './support/medida'

/**
 * Os dados de quem joga junto, na caixa da aba Jogar. No computador (1919 × 909) e no celular (390 × 844).
 * Com `E2E_CAPTURAS=<pasta>`, guarda uma imagem de cada situação.
 */
const painel = (page: Page) => page.locator('dialog.dv-rolagem[open]')

test('o amigo rola no painel, e os dados caem na minha caixa com o nome e o total', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(150_000)
  const { jogadores: [ana, bia], mestre } = await campanha(playwright, baseURL!, ['Vento', 'Brasa'])
  const minha = await abrir(browser, ana, name), dela = await abrir(browser, bia, name)
  await dela.getByRole('banner').getByRole('button', { name: 'Dados' }).click()
  await expect(painel(dela)).toHaveAttribute('data-fase', 'dentro')
  await painel(dela).getByRole('button', { name: 'Pôr um d20' }).click()
  const cor = painel(dela).getByRole('group', { name: 'Cor dos seus dados' })
  await expect(cor.getByRole('button', { name: /já é de outra pessoa/ })).toHaveCount(1)
  await cor.getByRole('button', { name: 'Verde' }).click()
  await expect(cor.getByRole('button', { name: 'Verde' })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(async () => (await bia.api.call<{ color: string }>('GET', `/characters/${bia.ficha}/dice`)).color).toBe('verde')
  await foto(dela, name, 'painel')
  await painel(dela).getByRole('button', { name: 'Rolar', exact: true }).click()

  await expect(pessoas(minha)).toHaveCount(1, { timeout: 5_000 })
  await expect(pessoas(minha)).toContainText('Brasa')
  await expect(pessoas(minha)).toContainText('Rolagem livre')
  const total = await painel(dela).locator('.dv-rolagem-placa strong').textContent()
  await expect(pessoas(minha).locator('b')).toHaveText(total!, { timeout: 8_000 })
  await foto(minha, name, 'um-amigo')
  // A própria rolagem não volta para a caixa de quem rolou, e na dos outros ela some sozinha.
  expect(await pessoas(dela).count()).toBe(0)
  await expect(pessoas(minha)).toHaveCount(0, { timeout: 14_000 })

  // Em segredo, o amigo não recebe nada.
  const recebidas: string[] = []
  await painel(dela).getByRole('checkbox', { name: 'Rolar em segredo' }).check({ force: true })
  dela.on('request', r => { if (r.method() === 'POST' && r.url().endsWith('/rolls')) recebidas.push(r.postData()!) })
  await painel(dela).getByRole('button', { name: 'Rolar de novo' }).click()
  await expect.poll(() => recebidas.length).toBe(1)
  expect(JSON.parse(recebidas[0]).hidden).toBe(true)
  await minha.waitForTimeout(2_500)
  expect(await pessoas(minha).count()).toBe(0)
  // Fechar e reabrir com os dados na mesa não mostra a rolagem de novo.
  await dela.keyboard.press('Escape')
  await expect(painel(dela)).toHaveCount(0)
  await dela.getByRole('banner').getByRole('button', { name: 'Dados' }).click()
  await dela.waitForTimeout(800)
  expect(recebidas).toHaveLength(1)
  await mestre.ctx.dispose()
})

test('as cores cabem no teste de perícia, e rolar de novo continua em segredo', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(120_000)
  const { jogadores: [ana] } = await campanha(playwright, baseURL!, ['Vento'])
  const page = await abrir(browser, ana, name), enviadas: { test: string; hidden: boolean }[] = []
  page.on('request', r => { if (r.method() === 'POST' && r.url().endsWith('/rolls')) enviadas.push(r.postDataJSON()) })
  await page.getByRole('button', { name: /desarmado/i }).first().click()
  await expect(painel(page)).toHaveAttribute('data-fase', 'dentro')
  for (const largura of name === 'celular' ? [390] : [1919, 1366, 1100]) {
    await page.setViewportSize({ width: largura, height: largura === 390 ? 844 : largura === 1919 ? 909 : 768 })
    const folha = page.locator('.dv-rolagem-dados'), cabe = await folha.evaluate(no => {
      const topo = no.querySelector('header')!.getBoundingClientRect(), partes = [...no.querySelectorAll('header > *')].filter(x => x.getBoundingClientRect().width > 1).map(x => x.getBoundingClientRect())
      return partes.every(x => x.left >= topo.left - 1 && x.right <= topo.right + 1) && partes.every((a, i) => partes.every((b, k) => k <= i || a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1))
    })
    await foto(page, name, 'teste-' + largura)
    expect(cabe, 'cabeçalho dos dados em ' + largura).toBe(true)
  }
  await page.setViewportSize(tamanho(name))
  await painel(page).getByRole('checkbox', { name: 'Rolar em segredo' }).check({ force: true })
  await painel(page).getByRole('button', { name: 'Rolar', exact: true }).click()
  await expect.poll(() => enviadas.length).toBe(1)
  await expect(painel(page).getByRole('button', { name: 'Rolar de novo' })).toBeEnabled({ timeout: 10_000 })
  await painel(page).getByRole('button', { name: 'Rolar de novo' }).click()
  await expect.poll(() => enviadas.length).toBe(2)
  expect(enviadas.every(e => e.hidden)).toBe(true)
})

test('várias pessoas ao mesmo tempo: cada uma no seu lugar, e a caixa amplia', async ({ browser, playwright, baseURL }, { project: { name } }) => {
  test.setTimeout(150_000)
  const { jogadores } = await campanha(playwright, baseURL!, ['Vento', 'Brasa', 'Maria Antônia das Neves Cavalcanti', 'Nó', 'Eco', 'Sal', 'Rua'])
  const page = await abrir(browser, jogadores[0], name), outros = jogadores.slice(1)
  const jogar = (lista: Jogador[], vez: string) => Promise.all(lista.map((j, i) => rolar(j, vez, { set: i % 2 ? 'astrolabio' : 'circuito' })))
  await jogar(outros.slice(0, 2), 'a')
  await page.waitForTimeout(450)
  await foto(page, name, 'dois-no-ar', '.jogar-ritual')
  await expect(pessoas(page).locator('b')).toHaveCount(2, { timeout: 8_000 })
  await page.waitForTimeout(500)
  await foto(page, name, 'dois', '.jogar-ritual')
  await jogar(outros, 'b')
  await expect(pessoas(page)).toHaveCount(6)
  await expect(pessoas(page).locator('b')).toHaveCount(6, { timeout: 8_000 })
  await page.waitForTimeout(500)
  await foto(page, name, 'seis')
  await foto(page, name, 'seis-caixa', '.jogar-ritual')
  // Uma jogada nova logo antes: numa máquina lenta, a anterior já teria saído da caixa.
  await jogar(outros, 'd')
  await page.getByRole('button', { name: 'Ampliar a caixa de dados' }).click()
  const janela = page.getByRole('dialog', { name: 'Dados da campanha' })
  await expect(janela.locator('canvas')).toBeVisible()
  await expect(janela.locator('.dv-caixa-pessoas b')).toHaveCount(6, { timeout: 9_000 })
  await page.waitForTimeout(300)
  await foto(page, name, 'ampliada')
  await expect(page.locator('canvas')).toHaveCount(1)
  if (name !== 'celular') expect(await sobra(page)).toEqual({ lado: null, baixo: null })
  // Rerrolagem: só aquele dado cai, e o total muda.
  await rolar(outros[0], 'c', { only: 1, total: 23 })
  await expect(janela.locator('.dv-caixa-pessoas li', { hasText: 'Brasa' }).locator('b')).toHaveText('23', { timeout: 8_000 })
})
