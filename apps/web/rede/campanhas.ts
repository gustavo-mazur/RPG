import { request, type Basic, type CampaignSummary, type CampaignView, type Character } from '../app/client'
import { caminho, type Ok } from './caminho'

export type CampanhaDaLista = CampaignSummary & { masterName: string; characters: Basic[] }
/** `role` nulo: a conta ainda não participa. */
export type Convite = { id: string; name: string; masterName: string; role: CampaignSummary['role'] | null }

const de = (id: string, ...resto: string[]) => caminho('campaigns', id, ...resto)

export const listarCampanhas = () => request<CampanhaDaLista[]>('/campaigns')
export const criarCampanha = (name: string) => request<CampaignSummary>('/campaigns', 'POST', { name })
export const abrirConvite = (codigo: string) => request<Convite>(de('invites', codigo))
export const aceitarConvite = (code: string) => request<CampaignSummary>(de('join'), 'POST', { code })

export const abrirCampanha = (id: string) => request<CampaignView>(de(id))
export const sairDaCampanha = (id: string) => request<Ok>(de(id, 'leave'), 'POST')
export const levarFicha = (id: string, characterId: string) => request<Ok>(de(id, 'characters'), 'POST', { characterId })
export const retirarFicha = (id: string, ficha: string) => request<Ok>(de(id, 'characters', ficha), 'DELETE')

// Só o mestre.
export const renomearCampanha = (id: string, name: string) => request<CampaignSummary>(de(id), 'PATCH', { name })
export const excluirCampanha = (id: string) => request<Ok>(de(id), 'DELETE')
export const trocarConvite = (id: string) => request<{ code: string }>(de(id, 'code'), 'POST')
/** As fichas do jogador saem junto, e o convite é trocado. */
export const removerJogador = (id: string, jogador: string) => request<{ code: string }>(de(id, 'members', jogador), 'DELETE')
export const lerFichaDoJogador = (id: string, ficha: string) => request<Character>(de(id, 'characters', ficha))
