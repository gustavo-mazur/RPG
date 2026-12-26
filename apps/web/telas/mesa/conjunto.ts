import { skills } from '@rpg/catalog'
import type { OpcaoDeEscolha } from '@rpg/ui/src/dossie'
import type { RolagemEmConjunto, Soltura } from '../../rede/rolagens'
import { chegou, NA_CAIXA, type NaCaixa } from '../jogar/amigos'
import { recebeu, type Linha } from './doDia'

/** `vistos`: os que algum evento já contou. `acabados`: os soltos e os cancelados. */
export type Andamento = { aberto: RolagemEmConjunto | null; vistos: readonly string[]; acabados: readonly string[] }
export const SEM_CHAMADO: Andamento = { aberto: null, vistos: [], acabados: [] }

const com = (l: readonly string[], id: string) => l.includes(id) ? l : [...l, id]
/** O nulo não diz que o chamado acabou: ao conectar, ele pode ter saído antes de o chamado nascer. */
export const chegouChamado = (a: Andamento, c: RolagemEmConjunto | null): Andamento =>
  c && a.acabados.includes(c.id) ? a : { ...a, aberto: c, vistos: c ? com(a.vistos, c.id) : a.vistos }
/** A resposta do envio pode chegar depois do evento, já sem saber quem ficou pronto ou que os dados caíram. */
export const daResposta = (a: Andamento, c: RolagemEmConjunto): Andamento => a.vistos.includes(c.id) ? a : { ...a, aberto: c }
export const acabou = (a: Andamento, id: string): Andamento => ({ ...a, aberto: a.aberto?.id === id ? null : a.aberto, acabados: com(a.acabados, id) })

/** Todos entram juntos. Ao reconectar, a API repete a soltura: fica quem já caiu, e quem rolou de novo depois dela. */
export const naBandeja = (caixa: readonly NaCaixa[], { rolls, age }: Soltura, agora: number): readonly NaCaixa[] => age >= NA_CAIXA ? caixa
  : rolls.reduce((l, r) => {
    const atual = l.find(a => a.rolagem.characterId === r.characterId)
    return atual && (atual.rolagem.id === r.id || atual.desde > agora - age) ? l : chegou(l, { ...r, age }, agora)
  }, caixa)
/** Cada linha leva a hora da queda, e não a do evento: assim a soltura repetida não vence uma troca que a lista já traz. */
export const naLista = (linhas: readonly Linha[], { rolls, age }: Soltura, agora: number): readonly Linha[] =>
  rolls.reduce((l, r) => l.some(x => x.roll.id === r.id) ? l : recebeu(l, { kind: 'player', roll: { ...r, age: 0 } }, agora - age), linhas)

export const LIVRE = 'livre'
export const PERICIAS: readonly OpcaoDeEscolha[] = [{ id: LIVRE, nome: 'Livre: cada um escolhe' }, ...skills.map(s => ({ id: s.id, nome: s.name }))]
export const periciaPedida = (opcao: string) => opcao === LIVRE ? null : opcao
export const nomeDoTeste = (skill: string | null) => skill === null ? 'Teste livre' : skills.find(s => s.id === skill)?.name ?? skill

export function resumo({ characters }: RolagemEmConjunto) {
  const total = characters.length, prontos = characters.filter(c => c.ready).length
  return { prontos, frase: !prontos ? 'Ninguém está pronto ainda.' : prontos === total ? 'Todos prontos. Os dados vão cair.'
    : `Prontos: ${prontos} de ${total}. Soltar agora deixa ${total - prontos} de fora.` }
}
