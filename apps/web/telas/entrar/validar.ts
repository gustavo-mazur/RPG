import { z } from 'zod'

export type Campo = 'nome' | 'email' | 'senha'
export type Valores = Partial<Record<Campo, string>>
export type Modo = 'entrar' | 'criar' | 'recuperar'

/** Os campos de cada modo, na ordem da tela. */
export const CAMPOS: Record<Modo, readonly Campo[]> = {
  entrar: ['email', 'senha'],
  criar: ['nome', 'email', 'senha'],
  recuperar: ['email'],
}

/** Os mesmos limites da API. A senha nunca é aparada. */
const REGRAS: Record<Campo, z.ZodType<string>> = {
  nome: z.string().trim().min(1, 'Informe o nome.').max(100, 'Use no máximo 100 caracteres.'),
  email: z.string().trim().max(254, 'Use no máximo 254 caracteres.').email('Informe um e-mail válido.'),
  senha: z.string().min(8, 'Use pelo menos 8 caracteres.').max(128, 'Use no máximo 128 caracteres.'),
}

/** Confere os campos e devolve os valores prontos para o envio, com um erro por campo. */
export function validar(campos: readonly Campo[], escrito: (campo: Campo) => string) {
  const valores: Valores = {}, erros: Valores = {}
  for (const campo of campos) {
    const lido = REGRAS[campo].safeParse(escrito(campo))
    if (lido.success) valores[campo] = lido.data
    else erros[campo] = lido.error.issues[0].message
  }
  return { valores, erros }
}
