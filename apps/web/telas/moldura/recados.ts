import type { UseQueryResult } from '@tanstack/react-query'
import { message } from '../../app/client'
import type { PropsAviso } from './Aviso'
import type { Acao } from './useAcao'

/** Contagens do título, só com o que existe: `contar([2, 'rascunho', 'rascunhos'])` → `['2 rascunhos']`. */
export const contar = (...grupos: readonly (readonly [quantos: number, um: string, varios: string])[]) =>
  grupos.filter(([n]) => n > 0).map(([n, um, varios]) => `${n} ${n === 1 ? um : varios}`)

/** O que a etiqueta da moldura diz: a ação que falhou ou, sem ela, a lista que não pôde ser atualizada. */
export function avisoDaTela(acao: Pick<Acao, 'erro' | 'limpar'>, consulta: Pick<UseQueryResult, 'data' | 'error' | 'refetch'>): PropsAviso | null {
  if (acao.erro) return { texto: acao.erro, aoFechar: acao.limpar }
  if (consulta.data === undefined || !consulta.error) return null
  return { texto: 'A lista pode estar desatualizada. ' + message(consulta.error), aoTentar: () => { void consulta.refetch() } }
}
