import type { Condition } from '@rpg/schemas'
import { ALVOS } from '../../traducao/vocabulario'

/** O formulário. Os números ficam em texto até salvar, para dar para apagar e escrever de novo. */
export type Rascunho = Pick<Condition, 'name' | 'description' | 'origin' | 'target' | 'duration'> & { id: string | null; value: string; remaining: string }
export const VAZIO: Rascunho = { id: null, name: '', description: '', origin: '', target: '', duration: 'round', value: '0', remaining: '1' }
export const paraEditar = (c: Condition): Rascunho => ({ ...c, value: String(c.value), remaining: String(Math.max(1, c.remaining)) })

const inteiro = (texto: string) => /^-?\d{1,3}$/.test(texto.trim()) ? Number(texto) : null
/** O que falta para salvar, ou nada. */
export function falta(r: Rascunho) {
  if (!r.name.trim()) return 'Dê um nome à condição.'
  if (r.target && inteiro(r.value) === null) return 'Escreva quanto ela soma ou tira.'
  if (r.duration !== 'manual' && !((inteiro(r.remaining) ?? 0) > 0)) return 'Escreva quanto ela dura.'
}
export const paraSalvar = ({ id, value, remaining, ...r }: Rascunho, novoId: () => string): Condition => ({
  ...r, id: id ?? novoId(), name: r.name.trim(), value: r.target ? inteiro(value) ?? 0 : 0, remaining: r.duration === 'manual' ? 0 : inteiro(remaining) ?? 1,
})
export const OPCOES_DE_ALVO = Object.entries(ALVOS).map(([id, nome]) => ({ id: id || 'nada', nome: nome || 'Só descrição' }))
export const alvoDaOpcao = (id: string) => id === 'nada' ? '' : id
