import { afterEach, describe, expect, it, vi } from 'vitest'
import { enviarNota, novaNota } from './enviar'

const texto = { title: 'T', body: 'meu texto', areaId: 'velha', pinned: true }
/** Responde cada pedido com um código, na ordem, e guarda o que foi enviado. */
function servidor(...codigos: number[]) {
  const pedidos: { metodo: string; corpo: Record<string, unknown> }[] = []
  vi.stubGlobal('fetch', async (_: string, { method, body }: { method: string; body: string }) => {
    pedidos.push({ metodo: method, corpo: JSON.parse(body) })
    const status = codigos.shift() ?? 200
    return new Response(JSON.stringify(status < 400 ? { id: 'n1', revision: 9 } : { message: 'erro ' + status }), { status })
  })
  return pedidos
}
afterEach(() => vi.unstubAllGlobals())

describe('enviar a nota', () => {
  it('com a área excluída em outro aparelho, reenvia o mesmo texto sem ela e avisa', async () => {
    const pedidos = servidor(400), perdeu = vi.fn()
    expect(await enviarNota({ ficha: 'f' }, 'n1', texto, 4, perdeu)).toMatchObject({ revision: 9 })
    expect(pedidos.map(p => p.corpo)).toEqual([
      { ...texto, revision: 4 }, { title: 'T', body: 'meu texto', pinned: true, revision: 4 },
    ])
    expect(perdeu).toHaveBeenCalledOnce()
  })
  it('se a recusa não era da área, ela aparece', async () => {
    const perdeu = vi.fn()
    servidor(400, 400)
    await expect(enviarNota({ ficha: 'f' }, 'n1', texto, 4, perdeu)).rejects.toMatchObject({ status: 400 })
    servidor(400)
    await expect(enviarNota({ ficha: 'f' }, 'n1', { ...texto, areaId: null }, 4, perdeu)).rejects.toMatchObject({ status: 400 })
    expect(perdeu).not.toHaveBeenCalled()
  })
  it('nota excluída em outro aparelho volta com o texto', async () => {
    const pedidos = servidor(404, 400)
    await enviarNota({ ficha: 'f' }, 'n1', texto, 4, () => {})
    expect(pedidos.map(p => [p.metodo, p.corpo.id, p.corpo.body, p.corpo.areaId])).toEqual([
      ['PATCH', undefined, 'meu texto', 'velha'], ['POST', 'n1', 'meu texto', 'velha'], ['POST', 'n1', 'meu texto', undefined]])
  })
  it.each([0, 409, 503])('%i segue para quem controla o salvamento', async codigo => {
    servidor(codigo || 200)
    if (!codigo) vi.stubGlobal('fetch', async () => { throw new Error('rede') })
    await expect(enviarNota({ ficha: 'f' }, 'n1', texto, 4, () => {})).rejects.toMatchObject({ status: codigo })
  })
  it('nova nota em área que já não existe é criada sem área', async () => {
    const pedidos = servidor(400)
    await novaNota({ ficha: 'f' }, 'n1', 'velha', () => {})
    expect(pedidos.map(p => p.corpo.areaId)).toEqual(['velha', undefined])
  })
})
