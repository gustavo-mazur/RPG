export type NaFila<T> = { item: T; saindo: boolean }

/** A lista nova, com quem saiu mantido no lugar onde estava, marcado como `saindo`. */
export function fila<T extends { id: string }>(anterior: readonly NaFila<T>[], atuais: readonly T[]): NaFila<T>[] {
  const ids = new Set(atuais.map(i => i.id))
  const nova: NaFila<T>[] = atuais.map(item => ({ item, saindo: false }))
  anterior.forEach((a, i) => { if (!ids.has(a.item.id)) nova.splice(Math.min(i, nova.length), 0, { item: a.item, saindo: true }) })
  return nova
}

/** Quem herda o foco: o que passou a ocupar o lugar, senão o anterior. */
export const vizinho = (ids: readonly string[], posicao: number): string | undefined => ids[posicao] ?? ids[posicao - 1]
