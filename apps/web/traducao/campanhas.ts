import type { JogadorDaCampanha, OpcaoDeEscolha, PessoaDaCampanha, PropsCartaoDoPersonagem, PropsConvocacao } from '@rpg/ui/src/dossie'
import { isCritical } from '@rpg/rules'
import type { Basic, CampaignView, Vital } from '../app/client'
import type { CampanhaDaLista, Convite } from '../rede/campanhas'
import type { PersonagemDaLista } from '../rede/personagens'
import { fotoPequena } from './texto'
import { PAPEIS } from './vocabulario'

export const pessoa = ({ id, name, player, portrait }: Basic): PessoaDaCampanha =>
  ({ id, nome: name, jogador: player.trim() || undefined, foto: fotoPequena(id, portrait, name) })

export type PastaDaLista = { id: string; titulo: string } & (
  | { tipo: 'mestre'; personagens: PessoaDaCampanha[] }
  | { tipo: 'jogador'; mestre: string } & DoGrupo)
type DoGrupo = {
  eu: PessoaDaCampanha | null
  colegas: PessoaDaCampanha[]
  /** As outras fichas da mesma pessoa. A pasta só tem lugar para uma, e elas não são colegas. */
  outrasMinhas: PessoaDaCampanha[]
}
/** O que o jogador vê do grupo: a primeira ficha dele e a miniatura dos outros. */
export function grupo(fichas: readonly Basic[]): DoGrupo {
  const [eu = null, ...outrasMinhas] = fichas.filter(f => f.mine).map(pessoa)
  return { eu, outrasMinhas, colegas: fichas.filter(f => !f.mine).map(pessoa) }
}
export const pastas = (lista: readonly CampanhaDaLista[]): PastaDaLista[] => lista.map(c => {
  const tipo = PAPEIS.para(c.role)
  return tipo === 'mestre' ? { id: c.id, titulo: c.name, tipo, personagens: c.characters.map(pessoa) }
    : { id: c.id, titulo: c.name, tipo, mestre: c.masterName, ...grupo(c.characters) }
})

/** As fichas da conta que ainda não estão nesta campanha. A que está em outra aparece, com o motivo. */
export const fichasParaLevar = (fichas: readonly PersonagemDaLista[], campanha: string): OpcaoDeEscolha[] =>
  fichas.filter(f => f.campaign?.id !== campanha).map(f => ({
    id: f.id, nome: f.sheet.name.trim() || 'Novo personagem', frase: f.campaign?.name ?? (f.active ? 'Em jogo' : 'Rascunho'),
    indisponivel: f.campaign ? 'em outra campanha' : undefined,
  }))

export const convocacao = (c: Convite, codigo: string): Pick<PropsConvocacao, 'campanha' | 'mestre' | 'codigo' | 'situacao'> => ({
  campanha: c.name, mestre: c.masterName, codigo, situacao: c.role === 'master' ? 'mestre' : c.role === 'player' ? 'entrou' : 'pronta',
})

export type PainelDoMestre = Pick<Extract<CampaignView, { role: 'master' }>, 'members'> & { characters: readonly Vital[] }

type SemAcao<T> = T extends unknown ? Omit<T, 'aoAbrir'> : never
/** `id` é o da ficha ou, sem ficha, o da conta. */
export type CartaoDoMestre = { id: string; props: SemAcao<PropsCartaoDoPersonagem> }
/** As fichas levadas e, no fim, quem ainda não levou. */
export function cartoesDoMestre({ members, characters }: PainelDoMestre): CartaoDoMestre[] {
  const comFicha = new Set(characters.map(c => c.memberId))
  return [
    ...characters.map((c): CartaoDoMestre => {
      const quem = { nome: c.name, jogador: c.player, foto: fotoPequena(c.id, c.portrait, c.name) }
      if (!c.active) return { id: c.id, props: { situacao: 'em-criacao', ...quem } }
      return {
        id: c.id, props: {
          situacao: 'em-jogo', ...quem, defesa: c.defense, pv: { valor: c.pv, maximo: c.maxPv }, pe: { valor: c.pe, maximo: c.maxPe },
          sobrecarga: { valor: c.overload, maximo: c.maxOverload },
          // A peça usa o nome como chave da lista: duas condições iguais aparecem uma vez.
          condicoes: [...new Set(c.conditions.map(nome => nome.trim() || 'Sem nome'))], critica: isCritical(c),
        },
      }
    }),
    ...members.filter(m => !comFicha.has(m.id)).map((m): CartaoDoMestre => ({ id: m.id, props: { situacao: 'sem-ficha', jogador: m.name } })),
  ]
}
export const jogadores = ({ members, characters }: PainelDoMestre): JogadorDaCampanha[] =>
  members.map(m => ({ id: m.id, nome: m.name, fichas: characters.filter(c => c.memberId === m.id).length }))
