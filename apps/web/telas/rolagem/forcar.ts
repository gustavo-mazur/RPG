import type { Forced } from '@rpg/rules'
import type { Andamento } from './andamento'

/** Onde a sessão guarda a rodada em que Forçar Limites foi usada (p. 33). A ficha não tem lugar para isso. */
export const FORCAR = 'mesa:forcar-limites'
export const ultimoUso = (espera: Record<string, unknown>) => espera[FORCAR] as Forced | undefined
/** Outro teste ainda na mesa já fez a segunda rerrolagem: ela é a da rodada. */
export const usadaEmOutro = (espera: Record<string, unknown>, chave: string) =>
  Object.entries(espera).some(([nome, a]) => nome !== chave && ((a as Partial<Andamento> | undefined)?.rolagem?.rerolls ?? 0) > 1)
