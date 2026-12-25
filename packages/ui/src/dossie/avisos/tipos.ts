export type SituacaoConexao = 'sem' | 'reconectando' | 'conectado'
export type SituacaoGaveta = 'emperrada' | 'aberta'
export type SituacaoEnvio = 'salvo' | 'salvando' | 'pendente' | 'falhou'

export const CONEXAO: Record<SituacaoConexao, { titulo: string; frase: string }> = {
  sem: { titulo: 'Sem conexão', frase: 'Reconecte o aparelho para abrir a ficha e enviar as alterações pendentes.' },
  reconectando: { titulo: 'Reconectando', frase: 'Reconecte o aparelho para abrir a ficha e enviar as alterações pendentes.' },
  conectado: { titulo: 'Conectado', frase: 'O aparelho voltou a falar com a mesa.' },
}

export const textoPendentes = (n: number) => `${n} ${n === 1 ? 'alteração pendente' : 'alterações pendentes'}`

export function textoEnvio(situacao: SituacaoEnvio, pendentes: number) {
  if (situacao === 'salvo') return 'Salvo'
  if (situacao === 'salvando') return 'Salvando'
  if (situacao === 'falhou') return 'Não salvou'
  return textoPendentes(pendentes)
}
