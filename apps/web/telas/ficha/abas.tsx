import type { ComponentType } from 'react'
import type { AbaTopo } from '@rpg/ui/src/dossie'
import { ABAS, type Aba } from '../../app/_rotas/enderecos'
import { Anotacoes } from '../anotacoes/Anotacoes'
import { Essencia } from '../essencia'
import { Jogar } from '../jogar'
import { Perfil } from '../perfil/Perfil'
import { Personagem } from '../personagem/Personagem'
import { EmMontagem } from './EmMontagem'

export const NOMES: Record<Aba, string> = {
  jogar: 'Jogar', personagem: 'Personagem', essencia: 'Essência', mochila: 'Mochila', perfil: 'Perfil', anotacoes: 'Anotações',
}
export const ABAS_DO_TOPO: AbaTopo[] = ABAS.map(id => ({ id, nome: NOMES[id], icone: id }))

const provisoria = (aba: Aba) => () => <EmMontagem titulo={NOMES[aba]} />

/**
 * **O encaixe de cada aba.** Para montar uma, troque `provisoria(…)` pelo componente dela. Ele não recebe nada:
 * lê a ficha com `useFichaAberta()` e põe o conteúdo em `<MesaDaFicha titulo="…">`.
 */
export const CONTEUDO: Record<Aba, ComponentType> = {
  jogar: Jogar,
  personagem: Personagem,
  essencia: Essencia,
  mochila: provisoria('mochila'),
  perfil: Perfil,
  anotacoes: Anotacoes,
}
