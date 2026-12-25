import type { Faces } from '../icones/geometria'

export type Grau = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

/** Número com sinal, com o menos tipográfico: +2, −2. */
export const comSinal = (n: number) => n < 0 ? `−${-n}` : `+${n}`

/** Junta dados iguais, na ordem em que aparecem: 2d4 e 1d6. */
export function contarDados(dados: readonly Faces[]) {
  const grupos = new Map<Faces, number>()
  for (const d of dados) grupos.set(d, (grupos.get(d) ?? 0) + 1)
  return [...grupos].map(([faces, n]) => `${n}d${faces}`).join(' e ') || 'sem dados'
}

/** Nome lido por leitor de tela. Começa pelo texto visível, para o comando de voz funcionar. */
export function descrever({ nome, ajuste, atributo, grau, dados, resultado }: {
  nome: string; ajuste: number; atributo: string; grau: Grau; dados: readonly Faces[]; resultado: number | null
}) {
  return [
    ajuste ? `${nome} ${comSinal(ajuste)}` : nome, atributo, `grau ${grau}`, contarDados(dados),
    resultado !== null && `resultado ${resultado}`,
  ].filter(Boolean).join(', ')
}

/** O que os controles da edição permitem. Quem está marcada sempre pode ser desmarcada, mesmo acima do máximo. */
export const edicao = (grau: Grau, maximo: Grau) => {
  const marcada = grau > 0
  return { marcada, podeMarcar: marcada || maximo > 0, podeDescer: grau > 1, podeSubir: marcada && grau < maximo }
}
