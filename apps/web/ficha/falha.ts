import { ApiError, message } from '../app/client'

/**
 * - `temporaria`: sem resposta ou erro do servidor. Vale repetir sozinho.
 * - `conflito`: outra sessão gravou antes (409). Só a pessoa decide qual versão fica.
 * - `recusada`: qualquer outro 4xx. Repetir igual não adianta; é preciso corrigir ou entrar de novo.
 */
export type Falha = { tipo: 'temporaria' | 'conflito' | 'recusada'; codigo: number; mensagem: string }

const mensagens: Partial<Record<number, string>> = {
  401: 'Sua sessão terminou. Entre novamente para salvar.',
  // O servidor responde a este em inglês.
  413: 'O conteúdo ficou grande demais para ser salvo. Reduza os textos.',
}

export function classificar(erro: unknown): Falha {
  const codigo = erro instanceof ApiError ? erro.status : 0
  const tipo = !codigo || codigo >= 500 ? 'temporaria' : codigo === 409 ? 'conflito' : 'recusada'
  return { tipo, codigo, mensagem: mensagens[codigo] ?? message(erro) }
}

/** O servidor leu o conteúdo e não o aceitou: um conteúdo novo pode passar. */
export const conteudoRecusado = (falha?: Falha) => !!falha && [400, 413, 422].includes(falha.codigo)
