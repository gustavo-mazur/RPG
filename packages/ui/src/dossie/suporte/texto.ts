import type { TipoDeItem } from '../itens'

export type LugarEquipado = {
  id: string
  tipo: TipoDeItem
  /** Nome do lugar, por exemplo "Arma". */
  rotulo: string
  item?: {
    id: string
    nome: string
    /** Linha de baixo da placa, já pronta: "1d6 + 2 cortante", "+3 na Defesa". */
    dados?: string
    semProficiencia?: boolean
  }
  /** O equipamento ainda está entrando: um gancho aberto e o objeto torto. */
  encaixando?: boolean
  /** Motivo escrito na placa. Com ele, o lugar fica desligado. */
  desligado?: string
  /** Força um estado visual. Só a galeria usa. */
  estado?: 'cima' | 'apertado' | 'foco'
}

/** Nome acessível do botão do lugar. */
export function descreverLugar({ rotulo, item, encaixando, desligado }: LugarEquipado) {
  const partes = item
    ? [`${rotulo}: ${item.nome.trim() || 'Sem nome'}`, item.dados, encaixando ? 'encaixando' : 'em uso', item.semProficiencia && 'sem proficiência']
    : [`${rotulo}: vazio`, !desligado && 'escolher equipamento']
  return [...partes, desligado].filter(Boolean).join(', ')
}

export const textoDasMaos = ({ ocupadas, total }: { ocupadas: number; total: number }) => `Mãos ocupadas: ${ocupadas} de ${total}`
