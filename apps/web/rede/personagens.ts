import { request, type Character } from '../app/client'
import { caminho, type Ok } from './caminho'

export type PersonagemDaLista = Character & {
  portrait: string | null
  step: number
  campaign: { id: string; name: string } | null
}
export type Lancamento = {
  id: string; action: string; createdAt: string; amount: number; balance: number
  /** A ação que este lançamento desfez. */
  undoes: string | null
  undone: boolean
}
export type Extrato = { initial: number; balance: number; entries: Lancamento[] }
/** O segredo não vem aqui: ele só aparece ao criar o link. */
export type LinkDeLeitura = { id: string; createdAt: string }

const de = (id: string, ...resto: string[]) => caminho('characters', id, ...resto)

export const listarPersonagens = () => request<PersonagemDaLista[]>('/characters')
export const criarPersonagem = () => request<Character>('/characters', 'POST', {})
/** Na tela da ficha use `useFichaAberta`, que inclui o que ainda não foi salvo. */
export const abrirPersonagem = (id: string) => request<Character>(de(id))
export const duplicarPersonagem = (id: string) => request<Character>(de(id, 'duplicate'), 'POST', {})
export const excluirPersonagem = (id: string) => request<Ok>(de(id), 'DELETE')
/** Guarda onde a criação parou, de 1 a 7. Não muda a revisão da ficha. */
export const guardarEtapa = (id: string, step: number) => request<{ step: number }>(de(id, 'step'), 'PATCH', { step })
export const abrirExtrato = (id: string) => request<Extrato>(de(id, 'money'))

export const listarLinks = (id: string) => request<LinkDeLeitura[]>(de(id, 'shares'))
/** `token` só é devolvido desta vez. */
export const criarLink = (id: string) => request<{ id: string; token: string }>(de(id, 'shares'), 'POST', {})
export const revogarLink = (id: string, link: string) => request<Ok>(de(id, 'shares', link), 'DELETE')
