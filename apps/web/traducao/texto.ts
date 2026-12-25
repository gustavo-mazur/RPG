import type { FotoCracha } from '@rpg/ui/src/dossie'
import { miniatura } from '../rede/perfil'

/** Com o sinal de menos tipográfico, como as peças escrevem: +2, −2, 0. */
export const comSinal = (n: number) => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0'
export const faltaPe = (n: number) => (n === 1 ? 'Falta ' : 'Faltam ') + n + ' PE'
export const semAcento = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
/** Texto em branco vira ausência, para a peça usar o vazio dela. */
export const ouNada = (t: string) => t.trim() || undefined
export const trocar = <T extends { id: string }>(lista: readonly T[], id: string, mudanca: Partial<T>) =>
  lista.map(x => x.id === id ? { ...x, ...mudanca } : x)
export const sem = <T extends { id: string }>(lista: readonly T[], id: string) => lista.filter(x => x.id !== id)

/** A miniatura já vem recortada da API: o enquadramento só vale para a imagem inteira. */
export const fotoPequena = (id: string, versao: string | null | undefined, nome: string): FotoCracha | null =>
  versao ? { src: miniatura(id, versao), alt: retratoDe(nome) } : null
export const retratoDe = (nome: string) => 'Retrato de ' + (nome.trim() || 'personagem sem nome')
