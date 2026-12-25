import { request } from '../app/client'
import { caminho, type Ok } from './caminho'

export type Area = { id: string; name: string }
export type Nota = {
  id: string; title: string; body: string; pinned: boolean
  /** Só nas notas do jogador. */
  areaId: string | null
  /** Só nas notas do mestre: o personagem de que a nota fala. */
  aboutId: string | null
  revision: number; createdAt: string; updatedAt: string
}
/** O caderno de uma ficha, do jogador, ou de uma campanha, do mestre. */
export type Caderno = { ficha: string } | { campanha: string }
type Textos = { title: string; body: string; pinned?: boolean }
/** Campos ausentes ficam como estão no servidor. */
type Ligacao<C extends Caderno> = C extends { ficha: string } ? { areaId?: string | null } : { aboutId?: string | null }

const notas = (caderno: Caderno, ...resto: string[]) =>
  ('ficha' in caderno ? caminho('characters', caderno.ficha) : caminho('campaigns', caderno.campanha)) + caminho('notes', ...resto)

export const listarNotas = (caderno: Caderno) => request<Nota[]>(notas(caderno))
/** `id` é escolhido no aparelho: repetir o envio não cria outra nota. */
export const criarNota = <C extends Caderno>(caderno: C, dados: { id: string } & Textos & Ligacao<C>) =>
  request<Nota>(notas(caderno), 'POST', dados)
export const salvarNota = <C extends Caderno>(caderno: C, id: string, dados: { revision: number } & Textos & Ligacao<C>) =>
  request<Nota>(notas(caderno, id), 'PATCH', dados)
export const excluirNota = (caderno: Caderno, id: string) => request<Ok>(notas(caderno, id), 'DELETE')

const areas = (ficha: string, ...resto: string[]) => caminho('characters', ficha, 'note-areas', ...resto)

export const listarAreas = (ficha: string) => request<Area[]>(areas(ficha))
/** `id` escolhido no aparelho, como nas notas. */
export const criarArea = (ficha: string, area: Area) => request<Area>(areas(ficha), 'POST', area)
export const renomearArea = (ficha: string, id: string, name: string) => request<Area>(areas(ficha, id), 'PATCH', { name })
/** As notas da área continuam no caderno, sem área. */
export const excluirArea = (ficha: string, id: string) => request<Ok>(areas(ficha, id), 'DELETE')
