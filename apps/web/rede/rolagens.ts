import type { DiceColor, DiceSet } from '@rpg/schemas'
import { ApiError, request } from '../app/client'
import { abrirCampanha } from './campanhas'
import { caminho, type Ok } from './caminho'

/** Sem ordem: por um número pulado, um jogador saberia que houve uma rolagem em segredo. */
export const idDaRolagem = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('')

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
  /** O chamado mudou. Vem também ao conectar; nulo quando não há nenhum, ou quando ele acabou. */
  aoConjunto?: (c: RolagemEmConjunto | null) => void
  /** Vem antes do `aoConjunto` nulo. */
  aoSoltar?: (s: Soltura) => void
  /** A conexão abriu, ou voltou depois de cair. */
  aoAbrir?: () => void
  /** A conexão caiu. Ela pode voltar em instantes. */
  aoCair?: () => void
}
/** A rolagem em conjunto que está sendo preparada. Há no máximo uma por campanha. */
export type RolagemEmConjunto = {
  id: string
  /** A perícia que o mestre pediu, ou nulo quando cada um escolhe o teste. */
  skill: string | null
  /** Quem foi chamado, na ordem da campanha. */
  characters: { characterId: string; name: string; color: DiceColor; ready: boolean }[]
}
/** Todos os dados de uma vez. Quem não ficou pronto a tempo não está em `rolls`. */
export type Soltura = { id: string; skill: string | null; rolls: RolagemRecebida[]; age: number }

export const chamarConjunto = (campanha: string, chamado: { skill: string | null; characters: string[] }) => request<RolagemEmConjunto>(caminho('campaigns', campanha, 'joint'), 'POST', chamado)
export const cancelarConjunto = (campanha: string, joint: string) => request<Ok>(caminho('campaigns', campanha, 'joint', joint), 'DELETE')
/** Solta os dados sem esperar quem demora. */
export const soltarConjunto = (campanha: string, joint: string) => request<Ok>(caminho('campaigns', campanha, 'joint', joint, 'release'), 'POST')
/** Os dados já sorteados ficam na API, sem ninguém ver, até todos estarem prontos. */
export const ficarPronto = (ficha: string, joint: string, roll: RolagemEnviada) => request<Ok>(caminho('characters', ficha, 'joint'), 'POST', { joint, roll })
export const voltarAPreparar = (ficha: string) => request<Ok>(caminho('characters', ficha, 'joint'), 'DELETE')

const DE_NOVO = 5_000
/**
 * Ouve a campanha até chamar a função devolvida. O navegador refaz sozinho a conexão que cai, mas desiste quando a
 * resposta é um erro, como a do site enquanto a API reinicia: daí a nova tentativa daqui. Ela para se a pessoa não
 * participa mais ou saiu da conta, e espera com a aba escondida: o túnel gratuito limita os acessos do mês.
 */
export function ouvirRolagens(campanha: string, { aoRolar, aoMestre, aoSuspense, aoConjunto, aoSoltar, aoAbrir, aoCair }: Ouvinte) {
  const ler = (e: Event) => JSON.parse((e as MessageEvent<string>).data)
  let conexao: EventSource, espera: ReturnType<typeof setTimeout> | undefined, demora = DE_NOVO, fechada = false
  const abrir = () => {
    const esta = conexao = new EventSource(ondeOuvir(campanha))
    // Eventos com nome próprio: uma página aberta antes desta versão os ignora.
    esta.onmessage = e => aoRolar?.(ler(e))
    esta.addEventListener('master', e => aoMestre?.(ler(e)))
    esta.addEventListener('suspense', e => aoSuspense?.(ler(e).age))
    esta.addEventListener('joint', e => aoConjunto?.(ler(e).joint))
    esta.addEventListener('release', e => aoSoltar?.(ler(e)))
    // Abas demais da mesma conta: a mais antiga cede o lugar até alguém voltar a ela, em vez de disputar sem fim.
    esta.addEventListener('replaced', () => { esta.close(); aoCair?.(); document.addEventListener('visibilitychange', tentar, { once: true }) })
    esta.onopen = () => { demora = DE_NOVO; aoAbrir?.() }
    esta.onerror = () => {
      if (fechada) return
      aoCair?.()
      if (esta.readyState === EventSource.CLOSED) insistir()
    }
  }
  const insistir = () => { espera = setTimeout(tentar, demora); demora = Math.min(60_000, demora * 2) }
  const tentar = async () => {
    if (document.hidden) return document.addEventListener('visibilitychange', tentar, { once: true })
    // O `EventSource` não conta qual foi o erro; um pedido comum conta.
    const erro = await abrirCampanha(campanha).then(() => null, e => e)
    if (fechada || erro instanceof ApiError && [401, 403, 404].includes(erro.status)) return
    if (erro) insistir(); else abrir()
  }
  abrir()
  return () => { fechada = true; clearTimeout(espera); document.removeEventListener('visibilitychange', tentar); conexao.close() }
}
/** Onde ouvir as rolagens da campanha, com `EventSource`. */
export const ondeOuvir = (campanha: string) => '/api' + caminho('campaigns', campanha, 'rolls')
