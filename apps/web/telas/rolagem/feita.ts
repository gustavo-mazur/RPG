import type { Sheet } from '@rpg/schemas'

/** A última conjuração paga: é o que a aba Jogar mostra no carimbo, no canhoto e nas cartas viradas. */
export type Feita = { id: string; desfecho: string; cartas: readonly string[]; total: number; antes: number; depois: number; vez: number }
export const FEITA = 'jogar:feita'
export const conjurada = (feita: Omit<Feita, 'vez'>) => (antes: unknown): Feita => ({ ...feita, vez: ((antes as Feita | undefined)?.vez ?? 0) + 1 })
/** Some quando os PE mudam depois dela, como ao desfazer. */
export function conjuracaoFeita(espera: Record<string, unknown>, s: Sheet): Feita | null {
  const feita = espera[FEITA] as Feita | undefined
  return feita && s.pe === feita.depois ? feita : null
}
