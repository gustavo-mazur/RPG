import type { Page } from '@playwright/test'

/** O que passou da janela, em cada direção. Tudo nulo quando a página cabe sem rolar. */
export async function sobra(page: Page) {
  await page.evaluate(() => document.fonts.ready.then(() => true))
  await page.waitForFunction(() => [...document.images].every(imagem => imagem.complete))
  return page.evaluate(() => {
    const { scrollWidth, scrollHeight, clientWidth, clientHeight } = document.documentElement
    const largura = Math.max(scrollWidth, document.body.scrollWidth), altura = Math.max(scrollHeight, document.body.scrollHeight)
    const culpados = (passou: (caixa: DOMRect) => boolean) => [...document.querySelectorAll('body *')].filter(elemento => {
      const caixa = elemento.getBoundingClientRect()
      return caixa.width > 0 && caixa.height > 0 && passou(caixa)
    }).slice(0, 4).map(elemento => elemento.tagName.toLowerCase() + '.' + String(elemento.getAttribute('class') ?? '').slice(0, 50))
    return {
      lado: largura > clientWidth ? `${largura}px em ${clientWidth}: ${culpados(caixa => caixa.right > clientWidth + 1).join(', ')}` : null,
      baixo: altura > clientHeight ? `${altura}px em ${clientHeight}: ${culpados(caixa => caixa.bottom > clientHeight + 1).join(', ')}` : null,
    }
  })
}
