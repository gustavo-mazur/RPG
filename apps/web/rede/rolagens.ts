import type { DiceColor, DiceSet } from '@rpg/schemas'
import { request } from '../app/client'
import { caminho, type Ok } from './caminho'

/** A campanha em que a ficha está e as cores dos dados nela. Fora de campanha, tudo nulo. */
export type DadosDaCampanha = { campaignId: string | null; color: DiceColor | null; taken: DiceColor[] }
export type RolagemEnviada = {
  id: string; test: string; set: DiceSet; total: number | null; hidden: boolean
  dice: { faces: number; value: number; kept: boolean }[]
  /** O único dado que caiu, numa rerrolagem. */
  only: number | null
}
/** `age`: há quantos milissegundos ela saiu, para quem abriu a tela depois. */
export type RolagemRecebida = RolagemEnviada & { characterId: string; name: string; color: DiceColor; age: number }

export const abrirDados = (ficha: string) => request<DadosDaCampanha>(caminho('characters', ficha, 'dice'))
export const pintarDados = (ficha: string, color: DiceColor) => request<DadosDaCampanha>(caminho('characters', ficha, 'dice'), 'PATCH', { color })
export const enviarRolagem = (ficha: string, rolagem: RolagemEnviada) => request<Ok>(caminho('characters', ficha, 'rolls'), 'POST', rolagem)
/** Onde ouvir as rolagens da campanha, com `EventSource`. */
export const ondeOuvir = (campanha: string) => '/api' + caminho('campaigns', campanha, 'rolls')
