import type { Query } from '@tanstack/react-query'
import { ApiError, message } from '../../app/client'
import type { PropsAviso } from '../moldura'

/** Consulta pouco: o túnel gratuito limita os acessos do mês. */
const INTERVALO = 30_000
/** Link revogado, ficha retirada ou campanha perdida. A API responde o mesmo a todos. */
export const semAcesso = (erro: unknown) => erro instanceof ApiError && erro.status === 404

/** A cada 30 s com a aba visível e ao voltar para ela. Para quando o acesso acaba, e nada fica guardado ao sair. */
export const EM_DIA = {
  staleTime: 5000, gcTime: 0,
  refetchInterval: (q: Query<any, any, any, any>) => semAcesso(q.state.error) ? false as const : INTERVALO,
  refetchOnWindowFocus: (q: Query<any, any, any, any>) => !semAcesso(q.state.error),
}
export const avisoDeAtraso = (erro: unknown, aoTentar: () => void): PropsAviso | null =>
  erro ? { texto: 'A ficha pode estar desatualizada. ' + message(erro), aoTentar } : null
