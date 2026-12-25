import { emptySheet } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { ApiError, type Character } from '../app/client'
import type { Ambiente } from './ambiente'
import type { Mudanca, Registro } from './sessao'

/** Espera as promessas em andamento assentarem, sem relógio. */
export const assentar = async () => { for (let i = 0; i < 60; i++) await Promise.resolve() }

/** Aparelho, relógio e servidor de mentira. O servidor segue o contrato da API: revisão, repetição e desfazer. */
export function mundo({ ativa = true, reaberta = false } = {}) {
  const guardado = new Map<string, unknown>()
  let agora = 0
  const agendados = new Set<{ quando: number; fazer: () => void }>()
  const reconexoes = new Set<() => void>()
  let ids = 0

  const nome = (name: string): Sheet => ({ ...emptySheet(), name })
  let personagem = { id: 'f1', name: 'Vento', active: ativa, version: 'playtest-1', revision: 3, updatedAt: '', sheet: nome('Vento') } as Character
  const feitas = new Map<string, Character>()
  const antes = new Map<string, Sheet>()
  let registros: Registro[] = reaberta ? [{ id: 'r0', action: 'Reaberta', createdAt: '', canUndo: false, editing: true }] : []
  const pedidos: { metodo: string; caminho: string; corpo?: Mudanca }[] = []
  // Cada falha é usada uma vez, na ordem, só nas gravações. `depois` grava e perde a resposta.
  const falhas: (number | 'depois' | Promise<number>)[] = []
  let historicoFalha = false, semRede = false

  const ambiente: Ambiente = {
    async pedir<T>(caminho: string, metodo = 'GET', corpo?: unknown) {
      pedidos.push({ metodo, caminho, corpo: corpo as Mudanca })
      await Promise.resolve()
      if (semRede) throw new ApiError(0, 'Sem conexão com o servidor.')
      if (metodo === 'GET') {
        if (!caminho.endsWith('/actions')) return personagem as T
        if (historicoFalha) throw new ApiError(0, 'Sem conexão com o servidor.')
        return registros as T
      }
      let falha = falhas.shift()
      if (falha instanceof Promise) falha = await falha
      if (typeof falha === 'number') throw new ApiError(falha, 'erro ' + falha)
      const { operationId, revision, sheet, action } = corpo as Mudanca
      const repetida = feitas.get(operationId)
      if (repetida) return repetida as T
      if (revision !== personagem.revision) throw new ApiError(409, 'A ficha mudou em outra sessão.')
      const desfeita = caminho.match(/actions\/(.+)\/undo$/)?.[1]
      const anterior = personagem.sheet
      personagem = {
        ...personagem, revision: revision + 1,
        active: personagem.active || caminho.endsWith('/complete'),
        sheet: desfeita ? antes.get(desfeita)! : sheet ?? anterior,
      }
      if (metodo === 'PATCH') registros = registros.map(r => ({ ...r, canUndo: false }))
      else {
        antes.set(operationId, anterior)
        const alvo = registros.findIndex(r => r.id === desfeita)
        // Depois de desfazer, a ação anterior passa a ser a desfazível.
        registros = [{ id: operationId, action: action ?? 'Desfeita', createdAt: '', canUndo: !!action, editing: false },
          ...registros.map((r, i) => ({ ...r, editing: false, canUndo: !!desfeita && i === alvo + 1 && antes.has(r.id) }))]
      }
      feitas.set(operationId, personagem)
      if (falha === 'depois') throw new ApiError(0, 'Sem conexão com o servidor.')
      return personagem as T
    },
    armazenamento: {
      ler: async <T>(chave: string) => structuredClone(guardado.get(chave)) as T | undefined,
      guardar: async (chave, valor) => { guardado.set(chave, structuredClone(valor)) },
      apagar: async chave => { guardado.delete(chave) },
    },
    depois(ms, fazer) {
      const item = { quando: agora + ms, fazer }
      agendados.add(item)
      return () => { agendados.delete(item) }
    },
    aoReconectar(fazer) { reconexoes.add(fazer); return () => { reconexoes.delete(fazer) } },
    novoId: () => 'op' + ++ids,
  }
  return {
    ambiente, guardado, pedidos, falhas, nome,
    servidor: () => personagem,
    outraSessao(name: string) { personagem = { ...personagem, revision: personagem.revision + 1, sheet: nome(name) } },
    falharHistorico(sim: boolean) { historicoFalha = sim },
    cairRede(sim: boolean) { semRede = sim },
    reconectar: () => reconexoes.forEach(fazer => fazer()),
    agendados: () => agendados.size,
    gravacoes: () => pedidos.filter(p => p.metodo !== 'GET'),
    consultas: () => pedidos.filter(p => p.metodo === 'GET' && p.caminho.endsWith('/actions')).length,
    async passar(ms: number) {
      await assentar()
      agora += ms
      for (const item of [...agendados]) if (item.quando <= agora) { agendados.delete(item); item.fazer() }
      await assentar()
    },
  }
}
