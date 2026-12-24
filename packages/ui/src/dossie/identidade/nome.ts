export type TamanhoNome = 'grande' | 'medio' | 'pequeno' | 'minimo'

/** Largura média de uma letra da Alumni Sans 850, em partes do corpo, com folga. */
const LETRA = 0.42
const TAMANHOS: readonly (readonly [TamanhoNome, corpo: number, linhas: number])[] =
  [['grande', 37, 2], ['medio', 30, 2], ['pequeno', 23, 3], ['minimo', 18, 4]]

/** Quantas linhas o texto ocupa quando cabem `porLinha` letras em cada uma. */
function linhas(nome: string, porLinha: number) {
  let total = 1, usadas = 0
  for (const palavra of nome.split(/\s+/)) {
    if (palavra.length > porLinha) return Infinity
    if (usadas && usadas + 1 + palavra.length > porLinha) { total++; usadas = palavra.length } else usadas += (usadas ? 1 : 0) + palavra.length
  }
  return total
}

/** Maior corpo em que o nome cabe na área fixa do crachá, sem cortar palavra. */
export function tamanhoDoNome(nome: string, largura: number): TamanhoNome {
  return TAMANHOS.find(([, corpo, cabem]) => linhas(nome, Math.floor(largura / (corpo * LETRA))) <= cabem)?.[0] ?? 'minimo'
}
