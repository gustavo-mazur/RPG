import { del, get, set } from 'idb-keyval'
import { request } from '../app/client'
import type { Ambiente } from './ambiente'

export const navegador: Ambiente = {
  pedir: request,
  armazenamento: { ler: chave => get(chave), guardar: (chave, valor) => set(chave, valor), apagar: chave => del(chave) },
  depois(ms, fazer) {
    const espera = setTimeout(fazer, ms)
    return () => clearTimeout(espera)
  },
  aoReconectar(fazer) {
    window.addEventListener('online', fazer)
    return () => window.removeEventListener('online', fazer)
  },
  novoId: () => crypto.randomUUID(),
}
