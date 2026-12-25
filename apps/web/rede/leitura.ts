import { request, requestImage, type Character } from '../app/client'

// O segredo do link vai só no cabeçalho, nunca no endereço.
export const lerPeloLink = (segredo: string) => request<Character>('/shared/character', 'GET', undefined, segredo)
export const lerImagemPeloLink = (segredo: string, versao: string) =>
  requestImage('/shared/portrait/full?v=' + encodeURIComponent(versao), segredo)
