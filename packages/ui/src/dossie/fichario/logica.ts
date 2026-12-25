export type IconeDeArea = 'pasta' | 'sessoes' | 'pessoas' | 'lugares' | 'pistas' | 'pendencias'
export type AreaDoFichario = { id: string; nome: string; icone?: IconeDeArea }
export type NotaDoFichario = {
  id: string
  /** Sem área, a nota aparece só em Todas. */
  areaId?: string | null
  titulo: string
  texto: string
  fixada?: boolean
  /** Data de criação já formatada. */
  quando?: string
}

export type MudancaDaNota = { titulo?: string; texto?: string; areaId?: string | null }

const limpo = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Notas da área que contêm a busca, sem contar acento. As fixadas vêm primeiro; o resto mantém a ordem recebida. */
export function visiveis<T extends NotaDoFichario>(notas: readonly T[], area: string | null, busca = ''): T[] {
  const procura = limpo(busca.trim())
  return notas
    .filter(n => (area === null || n.areaId === area) && limpo(`${n.titulo}\n${n.texto}`).includes(procura))
    .sort((a, b) => Number(!!b.fixada) - Number(!!a.fixada))
}

export const contar = (notas: readonly NotaDoFichario[], area: string | null) =>
  area === null ? notas.length : notas.filter(n => n.areaId === area).length

/** Nome na placa: título, ou o começo do texto, ou "Sem título". */
export const nomeDaNota = (n: NotaDoFichario) => n.titulo.trim() || n.texto.trim().split('\n')[0] || 'Sem título'

/** Excluir a área nunca apaga anotação. */
export function textoDaExclusao(nome: string, notas: number) {
  const sorte = notas === 0 ? 'Ela está vazia.' : notas === 1 ? 'A anotação dela continua em “Todas”.' : `As ${notas} anotações dela continuam em “Todas”.`
  return `A área “${nome}” deixa de existir. ${sorte}`
}
