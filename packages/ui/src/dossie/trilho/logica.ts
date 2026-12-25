export type Situacao = 'a-fazer' | 'completa' | 'falta'
export type Etapa = {
  id: string
  nome: string
  situacao: Situacao
  /** Quantas coisas faltam, quando `situacao` é `falta`. */
  faltam?: number
  /** Número da placa. Sem ele, a posição na lista. */
  numero?: number
  /** Só para a vitrine: desenha o estado sem o ponteiro. */
  'data-estado'?: 'cima' | 'foco'
}

export const textoDaFalta = (e: Etapa) => e.situacao === 'falta' ? `falta ${e.faltam ?? 1}` : ''
export const textoDaSituacao = (e: Etapa) =>
  textoDaFalta(e) || (e.situacao === 'completa' ? 'completa' : 'a fazer')

/** A frase que explica a prensa travada. Só descreve o que recebeu; quem decide é a tela. */
export function motivoTravado(etapas: readonly Etapa[]) {
  const restam = etapas.filter(e => e.situacao !== 'completa')
  if (!restam.length) return 'Ainda não dá para concluir.'
  return `Para concluir, termine: ${restam.map(e => e.faltam ? `${e.nome} (${textoDaFalta(e)})` : e.nome).join(', ')}.`
}
