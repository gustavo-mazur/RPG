// Lista em que o item removido continua no lugar dele até a saída terminar. Sem DOM, para testar direto.
export type NaLista<T> = { item: T; saindo: boolean; /** Entrou depois da primeira aparição. */ novo: boolean }

/** Os que ficaram seguem a ordem nova; quem saiu fica logo depois do vizinho de cima que tinha. */
export function juntar<T extends { id: string }>(antes: readonly NaLista<T>[], atuais: readonly T[]): NaLista<T>[] {
  const ids = new Set(atuais.map(i => i.id))
  const vivos = new Map(antes.filter(n => !n.saindo).map(n => [n.item.id, n]))
  const lista: NaLista<T>[] = atuais.map(item => ({ item, saindo: false, novo: vivos.get(item.id)?.novo ?? true }))
  antes.forEach((n, i) => {
    if (ids.has(n.item.id)) return
    const acima = i === 0 ? -1 : lista.findIndex(l => l.item.id === antes[i - 1].item.id)
    lista.splice(acima + 1, 0, { ...n, saindo: true })
  })
  return lista
}
