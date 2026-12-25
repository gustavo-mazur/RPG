import type { Manifestation } from '@rpg/schemas'
import type { EstadoFicha } from '../../ficha/sessao'

/** Onde a sessão guarda a manifestação aberta: ela sobrevive à troca de aba, ao conflito e à falta de rede. */
export const NA_BANCADA = 'essencia:bancada'
/** `antes` é como ela estava ao abrir. O `id` já é o definitivo, mesmo numa manifestação que ainda não está na ficha. */
export type Rascunho = { antes: Manifestation; agora: Manifestation }

export const rascunhoAberto = (espera: EstadoFicha['espera']) => espera[NA_BANCADA] as Rascunho | undefined
export const rascunhoMudou = (r: Rascunho | undefined) => !!r && JSON.stringify(r.antes) !== JSON.stringify(r.agora)
