import { NOME_DO_TIPO, type TipoDeItem } from './desenhos'

const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

/** `espacos` é o total ocupado, já contando a quantidade; `null` quando o jogador ainda não definiu. */
export function textoDosEspacos(espacos: number | null, quantidade = 1) {
  const lugar = espacos === null ? 'Sem espaço definido' : `${numero(espacos)} ${espacos === 1 ? 'espaço' : 'espaços'}`
  if (quantidade <= 1) return lugar
  return espacos === null ? `× ${numero(quantidade)}` : `× ${numero(quantidade)} · ${lugar}`
}

export function descreverItem({ nome, tipo, descricao, espacos, quantidade = 1, emUso, semProficiencia }: {
  nome: string; tipo: TipoDeItem; descricao?: string; espacos: number | null; quantidade?: number; emUso?: boolean; semProficiencia?: boolean
}) {
  const partes = [nome, NOME_DO_TIPO[tipo], textoDosEspacos(espacos, quantidade).replace('×', 'quantidade').replace(' ·', ',')]
  if (emUso) partes.push('em uso')
  if (semProficiencia) partes.push('sem proficiência')
  return `${partes.join(', ')}.${descricao ? ` ${descricao}` : ''}`
}
