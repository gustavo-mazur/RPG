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

/** De 1 a 6 grupos jogados de uma vez pelo mestre, cada um com o seu total. */
export type RolagemDoMestreEnviada = {
  id: string; test: string; set: DiceSet; hidden: boolean
  groups: { dice: { faces: number; value: number; kept: boolean }[]; total: number }[]
}
/** `revealed`: nasceu secreta e o mestre mostrou depois. Nesse caso `hidden` já é falso. */
export type RolagemDoMestre = RolagemDoMestreEnviada & { color: DiceColor; revealed: boolean; age: number }
/** Uma linha da lista do dia, da mais nova para a mais antiga. Só o mestre recebe. */
export type RolagemDoDia = { kind: 'player'; roll: RolagemRecebida } | { kind: 'master'; roll: RolagemDoMestre }

export const abrirDadosDoMestre = (campanha: string) => request<DadosDaCampanha>(caminho('campaigns', campanha, 'dice'))
export const pintarDadosDoMestre = (campanha: string, color: DiceColor) => request<DadosDaCampanha>(caminho('campaigns', campanha, 'dice'), 'PATCH', { color })
export const listarRolagensDoDia = (campanha: string) => request<RolagemDoDia[]>(caminho('campaigns', campanha, 'rolls', 'today'))
export const rolarComoMestre = (campanha: string, rolagem: RolagemDoMestreEnviada) => request<RolagemDoMestre>(caminho('campaigns', campanha, 'rolls'), 'POST', rolagem)
export const revelarRolagem = (campanha: string, rolagem: string) => request<RolagemDoMestre>(caminho('campaigns', campanha, 'rolls', rolagem, 'reveal'), 'POST')
export const fazerSuspense = (campanha: string) => request<Ok>(caminho('campaigns', campanha, 'suspense'), 'POST')

type Ouvinte = {
  aoRolar?: (r: RolagemRecebida) => void
  aoMestre?: (r: RolagemDoMestre) => void
  /** Há quantos milissegundos o mestre fez suspense. */
  aoSuspense?: (age: number) => void
  /** A conexão abriu, ou voltou depois de cair. */
  aoAbrir?: () => void
}
/** Ouve a campanha até chamar a função devolvida. O navegador refaz a conexão sozinho. */
export function ouvirRolagens(campanha: string, { aoRolar, aoMestre, aoSuspense, aoAbrir }: Ouvinte) {
  const conexao = new EventSource(ondeOuvir(campanha)), ler = (e: Event) => JSON.parse((e as MessageEvent<string>).data)
  // Eventos com nome próprio: uma página aberta antes desta versão os ignora.
  conexao.onmessage = e => aoRolar?.(ler(e))
  conexao.addEventListener('master', e => aoMestre?.(ler(e)))
  conexao.addEventListener('suspense', e => aoSuspense?.(ler(e).age))
  conexao.onopen = () => aoAbrir?.()
  return () => conexao.close()
}
/** Onde ouvir as rolagens da campanha, com `EventSource`. */
export const ondeOuvir = (campanha: string) => '/api' + caminho('campaigns', campanha, 'rolls')
