import type { NomeNaipe } from '../conjuracao/naipes'

export type CartaDoBaralho = {
  id: string
  nome: string
  naipe: NomeNaipe
  /** Custo em PE. Nulo é "ainda não preenchido": a carta mostra "?" e não pode ser usada. */
  custo: number | null
  /** Escrito pelo jogador. */
  texto?: string
  /** Falso mostra a etiqueta "Não conhecida". */
  conhecida?: boolean
  naMao?: boolean
}

/** Ordem e nome de cada compartimento (notas de leitura: Copas é Controle, Ouros é Utilidade). */
export const COMPARTIMENTOS: readonly { id: NomeNaipe; nome: string }[] = [
  { id: 'espadas', nome: 'Ataque' }, { id: 'copas', nome: 'Controle' }, { id: 'paus', nome: 'Efeitos' }, { id: 'ouros', nome: 'Utilidade' },
]
export const nomeDoNaipe = (naipe: NomeNaipe) => COMPARTIMENTOS.find(c => c.id === naipe)!.nome

/** Um passo no editor. Do vazio, "mais" começa em zero; "menos" não faz nada. */
export const mudarCusto = (custo: number | null, passo: 1 | -1) => custo === null ? (passo > 0 ? 0 : null) : Math.max(0, custo + passo)

export const contar = (cartas: readonly CartaDoBaralho[]) => ({
  conhecidas: cartas.filter(c => c.conhecida !== false).length,
  naMao: cartas.filter(c => c.naMao).length,
})

/** "4" ou "4 de 2". Sem limite, só a contagem. */
export const contagem = (n: number, limite?: number) => limite === undefined ? `${n}` : `${n} de ${limite}`

export const guardadas = (n: number) => n === 1 ? '1 carta guardada aqui.' : `${n} cartas guardadas aqui.`
