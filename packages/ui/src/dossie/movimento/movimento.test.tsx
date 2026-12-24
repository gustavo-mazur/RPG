import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TEMPO } from './tempos'
import { partida } from './useDeslize'
import { useMudou } from './useMudou'
import { usePresenca } from './usePresenca'

describe('movimento', () => {
  it('os tempos do CSS são os mesmos do código', () => {
    const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8')
    expect(css).toContain(`--dv-tempo-toque: ${TEMPO.toque}ms`)
    expect(css).toContain(`--dv-tempo-curto: ${TEMPO.curto}ms`)
    expect(css).toContain('--dv-curva-assentar: cubic-bezier(.2, .8, .2, 1)')
  })

  it('a peça parte de onde estava', () => {
    expect(partida({ x: 0, y: 2 }, { x: 0, y: 52 }, { x: 0, y: 0 })).toEqual({ x: 0, y: -50 })
  })
  it('interrompida no meio, parte do ponto em que parou', () => {
    // Abria de 2 para 52 e ainda faltavam 20: está em 32 e volta para 2.
    expect(partida({ x: 0, y: 52 }, { x: 0, y: 2 }, { x: 0, y: -20 })).toEqual({ x: 0, y: 30 })
  })

  it('a primeira aparição não conta como mudança', () => {
    const Vez = () => createElement('i', null, String(useMudou(17).vez))
    expect(renderToStaticMarkup(createElement(Vez))).toBe('<i>0</i>')
  })
  it('ninguém está saindo na primeira aparição', () => {
    const Saindo = () => createElement('i', null, usePresenca([{ id: 'a' }]).saindo.length)
    expect(renderToStaticMarkup(createElement(Saindo))).toBe('<i>0</i>')
  })
})
