// A conta da caixa. Só aritmética em centavos; regra de jogo não entra aqui.
export type Tipo = 'saida' | 'entrada'
export type Rascunho = { tipo: Tipo; valor: string; motivo: string }
export type Movimento = { tipo: Tipo; valor: number; motivo: string; saldo: number }
/** Uma linha do recibo. `valor` tem sinal; com `antes`, a linha mais nova mostra a conta. */
export type Lancamento = { id: string; motivo: string; valor: number; antes?: number }

/** Lê "25", "12,5" ou "1.250". Vazio vale 0; o que não é número vale NaN. */
export function lerValor(texto: string) {
  const t = texto.trim()
  if (!t) return 0
  const limpo = t.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t
  return /^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(limpo) ? Number(limpo) : NaN
}

const centavos = (v: number) => Math.round(v * 100)

export function fazerConta(saldo: number, { tipo, valor: texto }: Pick<Rascunho, 'tipo' | 'valor'>) {
  const valor = lerValor(texto)
  const invalido = Number.isNaN(valor)
  const novo = invalido ? saldo : (centavos(saldo) + (tipo === 'saida' ? -1 : 1) * centavos(valor)) / 100
  // Só falta quando a saída passa mesmo do saldo.
  const falta = tipo === 'saida' && !invalido && valor > 0 && novo < 0 ? -novo : 0
  return { valor, novo, falta, invalido, vazio: !invalido && valor === 0 }
}

export const numero = (v: number) =>
  v.toLocaleString('pt-BR', Number.isInteger(v) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** O recibo escreve a saída com o sinal de menos tipográfico. */
export const comSinal = (v: number) => (v < 0 ? '−' : '+') + numero(Math.abs(v))

/** Janelas do mostrador, com pelo menos três algarismos. A chave conta a partir da vírgula: a roda não troca de lugar. */
export function janelas(saldo: number) {
  const [inteiro, fracao] = numero(Math.abs(saldo)).split(',')
  const cheio = inteiro.padStart(3, '0')
  const lista = [...cheio].map((c, i) => ({ chave: `i${cheio.length - i}`, c }))
  if (fracao) lista.push({ chave: 'v', c: ',' }, ...[...fracao].map((c, i) => ({ chave: `f${i}`, c })))
  return lista
}
