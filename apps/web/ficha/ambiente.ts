import type { request } from '../app/client'

/** Tudo o que a sessão usa de fora. Os testes trocam a rede, o aparelho e o relógio. */
export type Ambiente = {
  /** Rejeita com `ApiError`; `status` 0 quer dizer que não houve resposta. */
  pedir: typeof request
  armazenamento: {
    ler: <T>(chave: string) => Promise<T | undefined>
    guardar: (chave: string, valor: unknown) => Promise<void>
    apagar: (chave: string) => Promise<void>
  }
  /** Agenda uma vez e devolve como cancelar. */
  depois: (ms: number, fazer: () => void) => () => void
  /** Avisa quando a conexão volta e devolve como parar de ouvir. */
  aoReconectar: (fazer: () => void) => () => void
  novoId: () => string
}
