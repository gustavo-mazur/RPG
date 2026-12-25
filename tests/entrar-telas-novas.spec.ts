import type { Page } from '@playwright/test'
import { alerts, expect, test, uniqueEmail } from './support/fixtures'
import { sobra } from './support/medida'

/**
 * Entrar e Nova senha do site novo, no computador (1919 × 909) e no celular (390 × 844).
 * Só vale onde as telas novas aparecem: em desenvolvimento, ou depois de trocadas.
 * Poucas contas de propósito: a API aceita 150 tentativas por endereço em 10 minutos.
 */
test.beforeEach(async ({ page }, info) => {
  test.setTimeout(120_000)
  await page.context().clearCookies()
  await page.setViewportSize(info.project.name === 'celular' ? { width: 390, height: 844 } : { width: 1919, height: 909 })
  await page.goto('/entrar', { timeout: 60_000 })
  await expect.poll(async () => new URL(page.url()).pathname === '/' || await titulo(page, 'Entrar').count() > 0, { timeout: 30_000 }).toBe(true)
  test.skip(new URL(page.url()).pathname === '/', 'telas novas ainda não trocadas neste endereço')
})

const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome })
const botao = (page: Page, nome: string) => page.getByRole('button', { name: nome, exact: true })
const campo = (page: Page, nome: string) => page.getByLabel(nome, { exact: true })
const chegar = (page: Page, onde: string) => page.waitForURL(url => url.pathname + url.search === onde, { timeout: 40_000 })
const ENVIADO = 'Se o e-mail estiver cadastrado e o envio estiver configurado, você receberá um link de recuperação.'
const FORTE = 'uma-senha-forte'

async function preencher(page: Page, email: string, senha: string) {
  await campo(page, 'E-mail').fill(email)
  await campo(page, 'Senha').fill(senha)
}
async function semSobra(page: Page, celular: boolean) {
  const { lado, baixo } = await sobra(page)
  expect.soft(lado, 'rolagem lateral').toBeNull()
  if (!celular) expect.soft(baixo, 'rolagem vertical').toBeNull()
}

test('cada situação cabe na tela, confere os campos e leva o foco ao primeiro erro', async ({ page }, info) => {
  const celular = info.project.name === 'celular'
  const pedidos: string[] = []
  page.on('request', pedido => { if (pedido.method() === 'POST') pedidos.push(pedido.url()) })
  await expect(campo(page, 'E-mail')).toHaveAttribute('autocomplete', 'username')
  await expect(campo(page, 'Senha')).toHaveAttribute('autocomplete', 'current-password')
  await semSobra(page, celular)
  await page.screenshot({ path: info.outputPath('entrar.png') })

  await campo(page, 'E-mail').fill('ana@example.org')
  await campo(page, 'Senha').fill('curta')
  await campo(page, 'Senha').press('Enter')
  await expect(page.getByText('Use pelo menos 8 caracteres.')).toBeVisible()
  await expect(campo(page, 'Senha')).toBeFocused()

  await botao(page, 'Criar conta').click()
  await expect(titulo(page, 'Criar conta')).toBeVisible()
  await expect(campo(page, 'E-mail')).toHaveValue('')
  await expect(campo(page, 'Nome do jogador')).toBeFocused()
  await expect(page.getByText('Use pelo menos 8 caracteres.')).toHaveCount(0)
  await expect(campo(page, 'Nome do jogador')).toHaveAttribute('autocomplete', 'name')
  await expect(campo(page, 'Senha')).toHaveAttribute('autocomplete', 'new-password')
  await botao(page, 'Criar conta').click()
  await expect(campo(page, 'Nome do jogador')).toBeFocused()
  await expect(campo(page, 'Nome do jogador')).toHaveAttribute('aria-invalid', 'true')
  await expect(campo(page, 'Nome do jogador')).toHaveAccessibleDescription('Informe o nome.')
  await expect(page.getByText('Informe um e-mail válido.')).toBeVisible()
  await expect(page.getByText('Use pelo menos 8 caracteres.')).toBeVisible()
  await semSobra(page, celular)
  await page.screenshot({ path: info.outputPath('criar-com-erros.png') })
  expect(pedidos).toEqual([])
})

test('criar conta entra, repetir o e-mail é recusado, senha errada fica na tela e Enter envia', async ({ page, guard }, info) => {
  guard.allow(/status of 40[19][^[]*\[[^\]]*\/api\/auth\/(login|register)\]/)
  const email = uniqueEmail('entrar')
  await botao(page, 'Criar conta').click()
  await campo(page, 'Nome do jogador').fill('Marina')
  await preencher(page, email, FORTE)
  await campo(page, 'Senha').press('Enter')
  await expect(titulo(page, 'Personagens')).toBeVisible({ timeout: 40_000 })
  // Quem já entrou não vê o formulário.
  await page.goto('/entrar')
  await chegar(page, '/personagens')
  await botao(page, 'Sair').click()
  await expect(titulo(page, 'Entrar')).toBeVisible({ timeout: 40_000 })

  await botao(page, 'Criar conta').click()
  await campo(page, 'Nome do jogador').fill('Outra')
  await preencher(page, email.toUpperCase(), FORTE)
  await botao(page, 'Criar conta').click()
  await expect(campo(page, 'E-mail')).toHaveAccessibleDescription('Este e-mail já está em uso.')
  await expect(campo(page, 'E-mail')).toBeFocused()

  await botao(page, 'Voltar para entrar').click()
  await preencher(page, email, 'senha-errada')
  await botao(page, 'Entrar').click()
  await expect(alerts(page)).toHaveText('E-mail ou senha incorretos.')
  await expect(campo(page, 'Senha')).toBeFocused()
  await expect(campo(page, 'E-mail')).toHaveValue(email)
  await semSobra(page, info.project.name === 'celular')
  await page.screenshot({ path: info.outputPath('senha-errada.png') })
  await campo(page, 'Senha').fill(FORTE)
  await campo(page, 'Senha').press('Enter')
  await expect(titulo(page, 'Personagens')).toBeVisible({ timeout: 40_000 })
})

test('recuperar responde o mesmo para conta que existe e que não existe', async ({ page, account }, info) => {
  await botao(page, 'Esqueci a senha').click()
  await expect(titulo(page, 'Recuperar senha')).toBeVisible()
  await expect(campo(page, 'Senha')).toHaveCount(0)
  for (const email of [account.email, uniqueEmail('ninguem')]) {
    await campo(page, 'E-mail').fill(email)
    const [resposta] = await Promise.all([page.waitForResponse('**/api/auth/forgot'), botao(page, 'Enviar link').click()])
    expect([resposta.status(), await resposta.json()]).toEqual([201, { ok: true }])
    await expect(page.getByRole('status')).toHaveText(ENVIADO)
    await expect(alerts(page)).toHaveCount(0)
  }
  await semSobra(page, info.project.name === 'celular')
  await botao(page, 'Voltar para entrar').click()
  await expect(page.getByText(ENVIADO)).toHaveCount(0)
})

test('limite de tentativas e servidor fora do ar mostram o motivo e guardam o que foi escrito', async ({ page, guard }) => {
  guard.allow(/status of 429|ERR_FAILED/)
  await preencher(page, 'ana@example.org', FORTE)
  await page.route('**/api/auth/login', rota => rota.fulfill({ status: 429, json: { message: 'Muitas tentativas. Aguarde alguns minutos.' } }), { times: 1 })
  await botao(page, 'Entrar').click()
  await expect(alerts(page)).toHaveText('Muitas tentativas. Aguarde alguns minutos.')
  await page.route('**/api/auth/login', rota => rota.abort(), { times: 1 })
  await botao(page, 'Entrar').click()
  await expect(alerts(page)).toHaveText('Sem conexão com o servidor.')
  await expect(campo(page, 'Senha')).toHaveValue(FORTE)
  // Durante o envio o botão espera, e não sai um segundo pedido.
  let pedidos = 0, soltar = () => {}
  const preso = new Promise<void>(ok => { soltar = ok })
  await page.route('**/api/auth/login', async rota => { pedidos++; await preso; await rota.fulfill({ status: 429, json: { message: 'Espere.' } }) })
  await botao(page, 'Entrar').click()
  await expect(botao(page, 'Aguarde…')).toBeDisabled()
  await campo(page, 'Senha').press('Enter')
  soltar()
  await expect(alerts(page)).toHaveText('Espere.')
  expect(pedidos).toBe(1)
})

test('sem resposta ao abrir, a tela oferece tentar de novo', async ({ page, guard }) => {
  guard.allow(/ERR_FAILED/)
  await page.route('**/api/auth/me', rota => rota.abort())
  await page.reload()
  await expect(page.getByRole('button', { name: /tentar|reconectar/i })).toBeVisible({ timeout: 20_000 })
  await expect(campo(page, 'E-mail')).toHaveCount(0)
  await page.unroute('**/api/auth/me')
  await page.getByRole('button', { name: /tentar|reconectar/i }).click()
  await expect(campo(page, 'E-mail')).toBeVisible()
})

test('nova senha: link recusado some do endereço, e o segredo não aparece', async ({ page, guard }, info) => {
  guard.allow(/status of 400[^[]*\[[^\]]*\/api\/auth\/reset\]/)
  const console_: string[] = [], segredo = 'Segredo_'.padEnd(43, 'x')
  page.on('console', linha => console_.push(linha.text()))
  await page.goto('/nova-senha#' + segredo)
  await expect(titulo(page, 'Definir nova senha')).toBeVisible()
  await expect(campo(page, 'Nova senha')).toHaveAttribute('autocomplete', 'new-password')
  await semSobra(page, info.project.name === 'celular')
  await campo(page, 'Nova senha').fill('curta')
  await campo(page, 'Nova senha').press('Enter')
  await expect(campo(page, 'Nova senha')).toHaveAccessibleDescription('Use pelo menos 8 caracteres.')
  expect(await page.content()).not.toContain(segredo)
  await campo(page, 'Nova senha').fill(FORTE)
  await campo(page, 'Nova senha').press('Enter')
  await expect(alerts(page)).toHaveText(/inválido ou expirou/)
  await expect(campo(page, 'Nova senha')).toHaveCount(0)
  expect(new URL(page.url()).hash).toBe('')
  expect(await page.content()).not.toContain(segredo)
  expect(console_.join('\n')).not.toContain(segredo)
  await semSobra(page, info.project.name === 'celular')
  // Link cortado: nem chega a pedir.
  await page.goto('/entrar')
  await page.goto('/nova-senha#cortado')
  await expect(alerts(page)).toHaveText(/inválido ou expirou/)
  await page.getByRole('link', { name: 'Ir para Entrar' }).click()
  await expect(titulo(page, 'Entrar')).toBeVisible()
})

test('nova senha aceita leva a Entrar com o recado', async ({ page }) => {
  // O banco de teste não envia e-mail: a troca aceita é simulada aqui.
  let corpo: unknown
  await page.route('**/api/auth/reset', async rota => { corpo = rota.request().postDataJSON(); await rota.fulfill({ status: 201, json: { ok: true } }) })
  const segredo = 'a'.repeat(43)
  await page.goto('/nova-senha#' + segredo)
  await campo(page, 'Nova senha').fill(FORTE)
  await botao(page, 'Definir nova senha').click()
  await expect(titulo(page, 'Entrar')).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('Senha atualizada. Entre com a nova senha.')
  expect(corpo).toEqual({ token: segredo, password: FORTE })
  expect(page.url()).not.toContain(segredo)
  await page.goBack()
  expect(page.url()).not.toContain(segredo)
})

test('volta ao convite depois de entrar, e recusa destino de fora', async ({ page, api, account }) => {
  const campanha = await api.call<{ id: string }>('POST', '/campaigns', { name: 'Mesa do convite' })
  const { code } = await api.call<{ code: string }>('GET', '/campaigns/' + campanha.id)
  await page.goto('/convite/' + code)
  await expect(titulo(page, 'Entrar')).toBeVisible({ timeout: 40_000 })
  // Passar por outro modo não perde o convite.
  await botao(page, 'Criar conta').click()
  await botao(page, 'Voltar para entrar').click()
  await preencher(page, account.email, account.password)
  await botao(page, 'Entrar').click()
  await expect(titulo(page, 'Convite')).toBeVisible({ timeout: 40_000 })
  expect(new URL(page.url()).pathname).toBe('/convite/' + code)

  // A entrada de verdade, e não só a sessão já aberta, também fica no site.
  await page.context().clearCookies()
  await page.goto('/entrar?volta=' + encodeURIComponent('https://mau.example/'))
  await preencher(page, account.email, account.password)
  await botao(page, 'Entrar').click()
  await chegar(page, '/personagens')
  for (const volta of ['//mau.example', '/\\mau.example', 'javascript:alert(1)']) {
    await page.goto('/entrar?volta=' + encodeURIComponent(volta))
    await chegar(page, '/personagens')
  }
})
