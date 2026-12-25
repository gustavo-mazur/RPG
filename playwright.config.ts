import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, devices } from '@playwright/test'
import { TROCADAS } from './apps/web/app/_rotas/telas'

/**
 * Testes de ponta a ponta da ficha digital.
 *
 * Com `E2E_BASE_URL` definido, a suíte só visita esse endereço (por exemplo, a imagem Docker em
 * http://127.0.0.1:3200) e não sobe nada. Sem a variável, o `webServer` abaixo inicia a API e o site
 * em portas próprias, com um banco SQLite temporário em `tmp/e2e/data`.
 *
 * Atenção: o `webServer` roda `pnpm build` em `apps/web`. Não use essa opção enquanto houver um
 * `next dev` ou outro build usando a mesma pasta `.next`.
 */
const external = process.env.E2E_BASE_URL?.replace(/\/$/, '')
const apiPort = Number(process.env.E2E_API_PORT || 3291)
const webPort = Number(process.env.E2E_WEB_PORT || 3292)
const dataDir = join(__dirname, 'tmp', 'e2e', 'data')

// Só o processo principal limpa o banco. Os workers também carregam este arquivo.
if (!external && !process.env.TEST_WORKER_INDEX) {
  rmSync(dataDir, { recursive: true, force: true })
}

/** Testes das telas antigas. Só valem com a ficha antiga no ar: para voltar a elas, desligue `ficha` em `telas.ts`. */
const ANTIGAS = /(anotacoes|auth|biblioteca|campanhas|compartilhamento|criacao|desktop|icones|jogo|layout|painel-mestre|perfil|regras|salvamento)\.spec\.ts/

export default defineConfig({
  testDir: './tests',
  outputDir: './tmp/e2e/results',
  // Arquivos rodam em paralelo; os testes de um arquivo rodam em ordem e dividem a mesma conta.
  fullyParallel: false,
  workers: 3,
  retries: 0,
  forbidOnly: !!process.env.CI,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: './tmp/e2e/report' }]],
  use: {
    baseURL: external || `http://127.0.0.1:${webPort}`,
    ...devices['Pixel 7'],
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    // O service worker só entra no arquivo pwa.spec.ts; nos demais ele atrapalharia as rotas e o modo offline.
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },
  projects: [
    { name: 'celular', testIgnore: TROCADAS.ficha ? ANTIGAS : /desktop\.spec\.ts/, use: { browserName: 'chromium' } },
    // Computador: tela larga e mouse, sem toque.
    {
      name: 'desktop', testMatch: TROCADAS.ficha ? /telas-novas\.spec\.ts/ : /(desktop|telas-novas)\.spec\.ts/,
      use: { browserName: 'chromium', ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false },
    },
  ],
  webServer: external ? undefined : [
    {
      command: 'node --require ts-node/register src/main.ts',
      cwd: join(__dirname, 'apps', 'api'),
      url: `http://127.0.0.1:${apiPort}/api/health`,
      env: {
        HOST: '127.0.0.1', PORT: String(apiPort), NODE_ENV: 'production',
        SQLITE_PATH: join(dataDir, 'fichas.sqlite'), PUBLIC_URL: '', SMTP_HOST: '',
      },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `pnpm build && pnpm --filter @rpg/web exec next start -H 127.0.0.1 -p ${webPort}`,
      cwd: __dirname,
      url: `http://127.0.0.1:${webPort}/`,
      env: { API_ORIGIN: `http://127.0.0.1:${apiPort}`, NEXT_TELEMETRY_DISABLED: '1' },
      reuseExistingServer: false,
      timeout: 300_000,
    },
  ],
})
