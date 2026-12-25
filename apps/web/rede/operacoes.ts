import type { SavedSection } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { request, type Cast, type Character } from '../app/client'
import type { Registro } from '../ficha/sessao'
import { caminho } from './caminho'

/**
 * Gravações da ficha, uma a uma. **As telas não usam estas funções:** quem grava é a sessão da ficha
 * (`apps/web/ficha`), com fila, repetição e conflito. Uma gravação por fora muda a revisão e põe a fila em conflito.
 */
type Operacao = { revision: number; operationId: string }

const de = (id: string, ...resto: string[]) => caminho('characters', id, ...resto)

export const salvarFicha = (id: string, dados: Operacao & { sheet: Sheet }) => request<Character>(de(id), 'PATCH', dados)
export const concluirCriacao = (id: string, dados: Operacao) => request<Character>(de(id, 'complete'), 'POST', dados)
export const cancelarReabertura = (id: string, dados: Operacao) => request<Character>(de(id, 'reopen', 'cancel'), 'POST', dados)
export const registrarAcao = (id: string, dados: Operacao & { sheet: Sheet; action: string; cast?: Cast; section?: SavedSection }) =>
  request<Character>(de(id, 'actions'), 'POST', dados)
export const desfazerAcao = (id: string, acao: string, dados: Operacao) => request<Character>(de(id, 'actions', acao, 'undo'), 'POST', dados)
export const listarAcoes = (id: string) => request<Registro[]>(de(id, 'actions'))
