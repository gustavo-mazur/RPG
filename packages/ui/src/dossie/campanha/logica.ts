/** Limite do nome, o mesmo da tela de campanhas. */
export const NOME_MAXIMO = 80

/** Quantos crachás cabem e quantos vão para a placa "+ N". A placa ocupa um dos lugares. */
export function lotacao<T>(lista: readonly T[], lugares = 3) {
  const cabem = lista.length <= lugares ? lista.length : lugares - 1
  return { vistos: lista.slice(0, cabem), resto: lista.length - cabem }
}

export const contagem = (n: number) => n === 0 ? 'Ninguém na mesa ainda' : n === 1 ? '1 personagem' : `${n} personagens`

/** Nome sem espaços sobrando, ou `null` quando não serve. */
export function nomeValido(texto: string) {
  const nome = texto.trim().replace(/\s+/g, ' ')
  return nome && nome.length <= NOME_MAXIMO ? nome : null
}

export const tamanhoDoTitulo = (titulo: string) => titulo.length > 46 ? 'longo' : titulo.length > 24 ? 'medio' : undefined

export const textoDasFichas = (n: number) => n === 0 ? 'Sem ficha ainda' : n === 1 ? '1 ficha' : `${n} fichas`
