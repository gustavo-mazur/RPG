import { expect, test } from './support/fixtures'

// Neste arquivo o service worker fica ligado (nos demais ele é bloqueado).
test.use({ serviceWorkers: 'allow' })

type CacheDump = Record<string, string[]>
// Executada dentro da página: lista o caminho de cada entrada de cada cache.
const dumpCaches = async (): Promise<CacheDump> => {
  const out: CacheDump = {}
  for (const name of await caches.keys()) {
    const cache = await caches.open(name)
    out[name] = (await cache.keys()).map(r => { const u = new URL(r.url); return u.pathname + u.search })
  }
  return out
}

test.describe('PWA', () => {
  test('o service worker não guarda respostas de /api', async ({ page, context, api }) => {
    const ficha = await api.ready()

    // Primeira visita instala o service worker; a segunda já passa por ele.
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
    await page.reload()
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { message: 'página controlada pelo service worker' }).toBe(true)
    expect(context.serviceWorkers().length).toBeGreaterThan(0)

    // Tráfego privado com o service worker no caminho: lista, ficha, histórico e link de leitura.
    await page.goto(`/ficha/${ficha.id}?aba=jogar`)
    await expect(page.getByRole('heading', { level: 1, name: 'Jogar' })).toBeVisible()
    await page.getByRole('button', { name: 'Histórico' }).click()
    await expect(page.getByRole('dialog', { name: 'Histórico' })).toBeVisible()
    const { token } = await api.call<{ token: string }>('POST', `/characters/${ficha.id}/shares`, {})
    const shared = await context.newPage()
    await shared.goto('/ler#' + token)
    await expect(shared.getByText('Somente leitura')).toBeVisible()
    await page.goto('/personagens')
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()

    // Os recursos estáticos entram no cache; nada de /api (nem a leitura compartilhada).
    await expect.poll(async () => Object.values(await page.evaluate(dumpCaches)).flat().length, { timeout: 15_000 }).toBeGreaterThan(3)
    const dump = await page.evaluate(dumpCaches)
    const entries = Object.values(dump).flat()
    expect(Object.keys(dump).some(name => name.startsWith('convergencia-assets-'))).toBe(true)
    expect(entries).toContain('/offline.html')
    expect(entries.some(path => path.startsWith('/_next/static/') || path.startsWith('/design/'))).toBe(true)
    expect(entries.filter(path => path.includes('/api'))).toEqual([])
    // Nenhuma entrada carrega o segredo do link nem o identificador da ficha.
    expect(entries.filter(path => path.includes(ficha.id) || path.includes(token))).toEqual([])

    // Perguntar ao cache diretamente também não encontra nada.
    const stored = await page.evaluate(async id => {
      const hits = await Promise.all(['/api/characters', '/api/characters/' + id, '/api/characters/' + id + '/actions',
        '/api/shared/character', '/api/auth/me'].map(async path => !!(await caches.match(path))))
      return hits
    }, ficha.id)
    expect(stored).toEqual([false, false, false, false, false])
  })

  test('sem conexão, a navegação mostra a tela de conexão indisponível', async ({ page, context }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Personagens' })).toBeVisible()
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
    await page.reload()
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
    // Deixa a página terminar tudo o que ainda carrega; sem isso, pedidos em andamento falhariam ao ficar offline
    // e sujariam o console por um motivo alheio ao que o teste verifica.
    await expect(page.getByText('Procurando fichas…')).toHaveCount(0)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready.then(() => true))
    await context.setOffline(true)
    await page.goto('/?offline=1').catch(() => {})
    await expect(page.getByRole('heading', { name: 'Sem conexão' })).toBeVisible()
    // O ícone está no cache da instalação e o service worker o devolve sem rede.
    await expect.poll(() => page.locator('img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), { message: 'ícone da tela offline' }).toBe(true)
    await expect(page.getByRole('button', { name: 'Tentar novamente' })).toBeVisible()
    // Nem a lista de fichas nem dados privados aparecem nessa tela.
    await expect(page.getByRole('heading', { name: 'Personagens' })).toHaveCount(0)
    await context.setOffline(false)
  })

  test('o manifesto declara um aplicativo instalável', async ({ page }) => {
    // Um só link, com cookies: atrás do ngrok gratuito, sem eles viria a página de aviso.
    await page.goto('/')
    await expect(page.locator('link[rel=manifest]')).toHaveCount(1)
    await expect(page.locator('link[rel=manifest]')).toHaveAttribute('crossorigin', 'use-credentials')
    const response = await page.request.get('/manifest.webmanifest')
    expect(response.ok()).toBe(true)
    const manifest = await response.json()
    expect(manifest).toMatchObject({ name: 'A Convergência RPG', start_url: '/', display: 'standalone', scope: '/' })
    const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes).sort()
    expect(sizes).toEqual(['192x192', '512x512', '512x512', '512x512'])
    expect(manifest.icons.map((icon: { purpose?: string }) => icon.purpose ?? 'any')).toEqual(['any', 'any', 'maskable', 'monochrome'])
    for (const icon of manifest.icons) {
      const image = await page.request.get(icon.src)
      expect(image.ok(), icon.src).toBe(true)
      expect(image.headers()['content-type']).toContain('image/png')
    }
  })
})
