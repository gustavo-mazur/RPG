import type { ComponentType } from 'react'
import type { AbaTopo } from '@rpg/ui/src/dossie'
import { ABAS, type Aba } from '../../app/_rotas/enderecos'
import { Anotacoes } from '../anotacoes/Anotacoes'
import { Essencia } from '../essencia'
import { Jogar } from '../jogar'
import { Mochila } from '../mochila'
import { Perfil } from '../perfil/Perfil'
import { Personagem } from '../personagem/Personagem'

export const NOMES: Record<Aba, string> = {
  jogar: 'Jogar', personagem: 'Personagem', essencia: 'Essência', mochila: 'Mochila', perfil: 'Perfil', anotacoes: 'Anotações',
}
export const ABAS_DO_TOPO: AbaTopo[] = ABAS.map(id => ({ id, nome: NOMES[id], icone: id }))

/**
 * **O encaixe de cada aba.** O componente não recebe nada:
 * lê a ficha com `useFichaAberta()` e põe o conteúdo em `<MesaDaFicha titulo="…">`.
 */
export const CONTEUDO: Record<Aba, ComponentType> = {
  jogar: Jogar,
  personagem: Personagem,
  essencia: Essencia,
  mochila: Mochila,
  perfil: Perfil,
  anotacoes: Anotacoes,
}
