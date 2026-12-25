/** Mesmo alfabeto de `apps/api/src/campaigns.ts`: sem 0, 1, I, L e O, que se confundem quando ditados. */
export const ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
export const TAMANHO = 8

/** Do texto digitado ou colado ao código: maiúsculas, sem espaço nem hífen. `recusados` são os sinais que não existem. */
export function limparCodigo(texto: string) {
  const sinais = [...texto.replace(/[\s-]/g, '').toUpperCase()]
  return {
    codigo: sinais.filter(s => ALFABETO.includes(s)).slice(0, TAMANHO).join(''),
    recusados: [...new Set(sinais.filter(s => !ALFABETO.includes(s)))],
  }
}
