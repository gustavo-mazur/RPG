import type { ComponentType } from 'react'
import { EtapaAtributos } from './EtapaAtributos'
import { EtapaEquipamentos } from './EtapaEquipamentos'
import { EtapaEssencia } from './EtapaEssencia'
import { EtapaHabilidades } from './EtapaHabilidades'
import { EtapaPericias } from './EtapaPericias'
import { EtapaPerfil } from './EtapaPerfil'
import { EtapaRevisao } from './EtapaRevisao'

/**
 * **O encaixe de cada etapa**, na ordem de `ETAPAS`. O componente não recebe nada: lê a ficha com
 * `useFichaAberta()`, muda com `useCriacao().mudar` e ocupa a área embaixo do trilho. Título, trilho,
 * avisos da ficha e conflito são da moldura; o aviso da própria etapa vai em `<AvisoDaEtapa>`.
 */
export const CONTEUDO: readonly ComponentType[] = [
  EtapaPerfil, EtapaAtributos, EtapaPericias, EtapaHabilidades, EtapaEssencia, EtapaEquipamentos, EtapaRevisao,
]
