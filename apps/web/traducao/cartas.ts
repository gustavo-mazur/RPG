import { calculate, cardUse } from '@rpg/rules'
import type { Card, Sheet } from '@rpg/schemas'
import type { CartaDaMao, CartaDoBaralho, MudancaDeCarta, NomeNaipe, PropsCaixaDoBaralho } from '@rpg/ui/src/dossie'
import { motivoDaFicha } from './essencia'
import { sem, trocar } from './texto'
import { NAIPES } from './vocabulario'

/** A ficha aceita carta sem naipe, e as peças não têm lugar para ela: a tela precisa mostrar estas à parte. */
export const cartasSemNaipe = (s: Sheet): Card[] => s.cards.filter(c => !c.suit)
const comNaipe = (s: Sheet) => s.cards.filter(c => c.suit)

/**
 * As cartas transportadas, com o custo já somado do que a regra cobra. A que não pode ser usada fica travada:
 * a desconhecida, tracejada; as outras, com "?". O porquê vai em `impedimentos`, pelo id.
 */
export function mao(s: Sheet, escolhidas: readonly string[] = [], despertar = false):
{ cartas: CartaDaMao[]; motivo: string; impedimentos: Record<string, string> } {
  const impedimentos: Record<string, string> = {}
  const cartas = comNaipe(s).filter(c => c.carried).map((c): CartaDaMao => {
    const { usable, cost, errors } = cardUse(s, c, despertar)
    if (!usable) impedimentos[c.id] = errors[0]
    return {
      id: c.id, nome: c.name, naipe: NAIPES.para(c.suit), custo: usable ? cost : null, texto: c.description,
      conhecida: c.known || usable, escolhida: escolhidas.includes(c.id),
    }
  })
  return { cartas, motivo: motivoDaFicha(s), impedimentos }
}

/** O baralho inteiro, para editar: aqui o custo é o que está escrito na carta. Os limites só avisam. */
export function baralho(s: Sheet): Pick<PropsCaixaDoBaralho, 'dominados' | 'motivo' | 'conhece' | 'leva'> & { cartas: CartaDoBaralho[] } {
  const { maxCards, maxCarried } = calculate(s)
  return {
    cartas: comNaipe(s).map(c => ({
      id: c.id, nome: c.name, naipe: NAIPES.para(c.suit), custo: c.cost, texto: c.description, conhecida: c.known, naMao: c.carried,
    })),
    dominados: s.essence.suits.map(NAIPES.para), motivo: motivoDaFicha(s), conhece: maxCards, leva: maxCarried,
  }
}
export function mudancaDaCarta(m: MudancaDeCarta): Partial<Card> {
  const nova: Partial<Card> = {}
  if (m.nome !== undefined) nova.name = m.nome
  if (m.naipe !== undefined) nova.suit = NAIPES.de(m.naipe)
  if (m.custo !== undefined) nova.cost = m.custo
  if (m.texto !== undefined) nova.description = m.texto
  if (m.conhecida !== undefined) nova.known = m.conhecida
  if (m.naMao !== undefined) nova.carried = m.naMao
  return nova
}
export const mudarCarta = (s: Sheet, id: string, m: MudancaDeCarta): Pick<Sheet, 'cards'> => ({ cards: trocar(s.cards, id, mudancaDaCarta(m)) })
export const excluirCarta = (s: Sheet, id: string): Pick<Sheet, 'cards'> => ({ cards: sem(s.cards, id) })
export const criarCarta = (s: Sheet, id: string, naipe: NomeNaipe): Pick<Sheet, 'cards'> =>
  ({ cards: [...s.cards, { id, name: '', description: '', suit: NAIPES.de(naipe), cost: null, known: true, carried: true }] })
export function dominarNaipe(s: Sheet, naipe: NomeNaipe, dominado: boolean): Pick<Sheet, 'essence'> {
  const id = NAIPES.de(naipe), outros = s.essence.suits.filter(x => x !== id)
  return { essence: { ...s.essence, suits: dominado ? [...outros, id] : outros } }
}
