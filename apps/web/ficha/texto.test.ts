import { describe, expect, it } from 'vitest'
import { ApiError } from '../app/client'
import { assentar, mundo } from './apoio'
import { createText } from './texto'

async function texto(guardado?: unknown) {
  const m = mundo()
  if (guardado) m.guardado.set('texto:1', guardado)
  const falhas: number[] = []
  const enviados: string[] = []
  const t = createText('texto:1', { body: 'antes', revision: 1 }, async (value, revision) => {
    enviados.push(value.body)
    const falha = falhas.shift()
    if (falha !== undefined) throw new ApiError(falha, 'erro ' + falha)
    return { revision: revision + 1 }
  }, m.ambiente)
  await assentar()
  return { m, t, falhas, enviados }
}

describe('texto com salvamento automático', () => {
  it('grava 800 ms depois da última tecla', async () => {
    const { m, t, enviados } = await texto()
    t.set({ body: 'a' }); t.set({ body: 'ab' })
    await m.passar(800)
    expect(enviados).toEqual(['ab'])
    expect(t.snapshot().state).toBe('salvo')
    expect(m.guardado.has('texto:1')).toBe(false)
  })

  it.each([400, 401, 403, 404, 413])('%i não aparece como falta de conexão e guarda o texto', async codigo => {
    const { m, t, falhas, enviados } = await texto()
    falhas.push(codigo)
    t.set({ body: 'a' })
    await m.passar(800)
    expect(t.snapshot()).toMatchObject({ state: 'recusado', value: { body: 'a' }, failure: { codigo } })
    expect(m.guardado.get('texto:1')).toMatchObject({ value: { body: 'a' }, revision: 1 })
    await m.passar(60_000)
    expect(enviados).toHaveLength(1)
    t.set({ body: 'b' })
    await m.passar(800)
    expect(t.snapshot().state).toBe('salvo')
  })

  it.each([[0, 'aguardando'], [503, 'aguardando'], [409, 'conflito']])('%i continua como %s', async (codigo, state) => {
    const { m, t, falhas } = await texto()
    falhas.push(codigo)
    t.set({ body: 'a' })
    await m.passar(800)
    expect(t.snapshot().state).toBe(state)
  })

  it('retoma o rascunho guardado por uma versão anterior', async () => {
    const { t, enviados } = await texto({ value: { body: 'offline' }, revision: 1, sent: undefined })
    expect(enviados).toEqual(['offline'])
    expect(t.snapshot()).toMatchObject({ state: 'salvo', value: { body: 'offline' } })
  })
})
