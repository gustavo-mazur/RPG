import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Carta, Manifestacao } from '.'

it('sem custo, carta e manifestação mostram "?" e não podem ser usadas', () => {
  const m = renderToStaticMarkup(<Manifestacao nome="Eco" motivo="M0 0" custo={null} aoEscolher={() => {}} />)
  const c = renderToStaticMarkup(<Carta nome="Eco" naipe="paus" motivo="M0 0" custo={null} />)
  for (const html of [m, c]) {
    expect(html).toContain('<b>?</b>')
    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain('sem custo')
  }
  expect(renderToStaticMarkup(<Carta nome="Eco" naipe="paus" motivo="M0 0" custo={0} />)).not.toContain('aria-disabled')
})
