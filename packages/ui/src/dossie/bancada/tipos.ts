import type { NomeIconeEssencia } from '../cartuchos'

/** Uma forma ou um efeito que cabe num encaixe. */
export type PecaDaBancada = { id: string; nome: string; icone: NomeIconeEssencia }
/** Um dente do cursor. `modificador` chega escrito, como "+2" ou "−1". */
export type Dente = { id: string; nome: string; modificador: string }
export type Tecnica = {
  nome: string
  descricao: string
  forma: string | null
  /** O primeiro é o principal; os outros são adicionais. `null` é encaixe vazio. */
  efeitos: (string | null)[]
  tempo: string
  alcance: string
  resolucao: string
  dano: string
  complexa: boolean
  /** Custo dos efeitos em PE, com o 1 inicial. `null` ainda não foi informado. */
  subtotal: number | null
}
export type AoMudar = (mudanca: Partial<Tecnica>) => void

/** Encaixes em duas fileiras: até quatro peças são duas colunas, como na folha. */
export const colunas = (pecas: number) => Math.max(2, Math.ceil(pecas / 2))
