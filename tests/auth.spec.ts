import { alerts, expect, test, uniqueEmail, password } from './support/fixtures'

// Este arquivo cria a própria conta pela interface; não usa a conta compartilhada do arquivo.
test.describe.configure({ mode: 'serial' })

const email = uniqueEmail('auth')
const nome = 'Marina Teste'

test.describe('Cadastro, saída e entrada', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('valida o formulário, cadastra, sai, recusa senha errada e entra', async ({ page, guard }) => {
    // A senha errada devolve 401 em /auth/login; é a resposta esperada neste teste.
    guard.allow(/status of 401[^[]*\[[^\]]*\/api\/auth\/login\]/)

    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()

    await page.getByRole('button', { name: 'Criar conta' }).click()
    await expect(page.getByRole('heading', { name: 'Criar conta' })).toBeVisible()

    // Validação no navegador, antes de qualquer pedido ao servidor.
    await page.getByLabel('Nome do jogador').fill(nome)
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha').fill('curta')
    await page.getByRole('button', { name: 'Criar conta' }).click()
    await expect(alerts(page)).toHaveText('Use pelo menos 8 caracteres.')

    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Criar conta' }).click()
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    await expect(page.getByText(nome + ' · Primeiro playtest')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Seu primeiro recruta' })).toBeVisible()

    // A sessão sobrevive ao recarregamento.
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()

    await page.getByRole('button', { name: 'Sair' }).click()
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
    // Sem sessão, recarregar continua mostrando a entrada.
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()

    // Senha errada: mensagem clara e nenhuma entrada.
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha').fill('senha-completamente-errada')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(alerts(page)).toHaveText('E-mail ou senha incorretos.')
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Personagens' })).toHaveCount(0)

    // Conta inexistente recebe a mesma mensagem (sem revelar quais e-mails existem).
    await page.getByLabel('E-mail').fill(uniqueEmail('inexistente'))
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(alerts(page)).toHaveText('E-mail ou senha incorretos.')

    // Senha certa.
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    await expect(page.getByText(nome + ' · Primeiro playtest')).toBeVisible()
  })

  test('abrir o site sem login não gera erros no console', async ({ page, guard }) => {
    // O 401 de /api/auth/me (visitante sem sessão) é o único erro tolerado; ver defaultAllowed em fixtures.ts.
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
    await page.getByRole('button', { name: 'Esqueci a senha' }).click()
    await expect(page.getByRole('heading', { name: 'Recuperar senha' })).toBeVisible()
    await page.getByRole('button', { name: 'Voltar para entrar' }).click()
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
    const outros = guard.errors.filter(line => !/\/api\/auth\/me\]/.test(line))
    expect(outros).toEqual([])
  })

  test('e-mail repetido no cadastro é recusado com mensagem', async ({ page, guard }) => {
    guard.allow(/status of 409[^[]*\[[^\]]*\/api\/auth\/register\]/)
    await page.goto('/')
    await page.getByRole('button', { name: 'Criar conta' }).click()
    await page.getByLabel('Nome do jogador').fill('Outra pessoa')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Criar conta' }).click()
    await expect(alerts(page)).toHaveText('Este e-mail já está em uso.')
    await expect(page.getByRole('heading', { name: 'Criar conta' })).toBeVisible()
  })
})
