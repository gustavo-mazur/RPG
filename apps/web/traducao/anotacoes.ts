import type { AreaDoFichario, MudancaDaNota, NotaDoFichario } from '@rpg/ui/src/dossie'
import type { Area, Nota } from '../rede/anotacoes'
import { semAcento } from './texto'
import { ICONES_DE_AREA } from './vocabulario'

const ICONES = new Map(Object.entries(ICONES_DE_AREA).map(([nome, icone]) => [semAcento(nome), icone]))
/** O ícone sai do nome: ao renomear uma área inicial, ela passa a usar a pasta. */
export const areas = (lista: readonly Area[]): AreaDoFichario[] => lista.map(({ id, name }) => ({ id, nome: name, icone: ICONES.get(semAcento(name)) ?? 'pasta' }))
/** No caderno do mestre, cada personagem faz o papel de uma área. */
export const areasDoMestre = (personagens: readonly { id: string; name: string }[]): AreaDoFichario[] =>
  personagens.map(p => ({ id: p.id, nome: p.name.trim() || 'Novo personagem', icone: 'pessoas' }))

const DATA = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const quando = (iso: string) => {
  const data = new Date(iso)
  return Number.isNaN(data.getTime()) ? undefined : DATA.format(data)
}
/** De quem é o caderno: a nota do jogador fica numa área; a do mestre fala de um personagem. */
export type Dono = 'jogador' | 'mestre'
export const notas = (lista: readonly Nota[], dono: Dono = 'jogador'): NotaDoFichario[] => lista.map(n => ({
  id: n.id, areaId: dono === 'jogador' ? n.areaId : n.aboutId, titulo: n.title, texto: n.body, fixada: n.pinned, quando: quando(n.createdAt),
}))

type Textos = Pick<Nota, 'title' | 'body'>
/** A API pede sempre título e texto; o que não vai no pedido fica como está lá. */
export const notaDoJogador = (atual: Textos, m: MudancaDaNota): Textos & { areaId?: string | null } =>
  ({ title: m.titulo ?? atual.title, body: m.texto ?? atual.body, ...(m.areaId !== undefined && { areaId: m.areaId }) })
export const notaDoMestre = (atual: Textos, m: MudancaDaNota): Textos & { aboutId?: string | null } =>
  ({ title: m.titulo ?? atual.title, body: m.texto ?? atual.body, ...(m.areaId !== undefined && { aboutId: m.areaId }) })
export const notaFixada = ({ title, body }: Textos, fixada: boolean) => ({ title, body, pinned: fixada })
