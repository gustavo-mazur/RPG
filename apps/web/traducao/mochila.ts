import { applyResources, calculate, damageText, editItem, lacksProficiency } from '@rpg/rules'
import type { Item, Sheet } from '@rpg/schemas'
import type {
  Implante, ItemCarregado, LancamentoDeDinheiro, LugarEquipado, MovimentoDeDinheiro, PropsBaiaDeImplantes, PropsEstojoDeCarga, PropsItem,
} from '@rpg/ui/src/dossie'
import type { Extrato } from '../rede/personagens'
import { comSinal, ouNada, sem } from './texto'
import { TIPOS_DE_ITEM } from './vocabulario'

/** O que o item ocupa, com a quantidade, pela conta da regra. Nulo quando ninguém informou. */
const espacosDe = (s: Sheet, item: Item) => item.spaces === null ? null : calculate({ ...s, items: [item] }).load
const semProficiencia = (s: Sheet, item: Item) => lacksProficiency(s, item) || undefined

export const itens = (s: Sheet): (Omit<PropsItem, 'escolhido' | 'compacto'> & { id: string; preparado: boolean })[] => s.items.map(x => ({
  id: x.id, nome: x.name, tipo: TIPOS_DE_ITEM.para(x.kind), descricao: ouNada(x.description), espacos: espacosDe(s, x),
  quantidade: x.quantity, emUso: x.equipped, semProficiencia: semProficiencia(s, x), preparado: x.prepared,
}))
export const carga = (s: Sheet): Pick<PropsEstojoDeCarga, 'limite'> & { itens: ItemCarregado[] } => ({
  limite: s.capacity,
  itens: s.items.map(x => ({ id: x.id, nome: x.name.trim() || 'Sem nome', espacos: espacosDe(s, x), preparado: x.prepared })),
})

const ROTULOS: Record<Item['kind'], string> = { weapon: 'Arma', armor: 'Armadura', shield: 'Escudo', kit: 'Kit', item: 'Item' }
/** Onde cada coisa em uso fica pendurada. Vago, o id é o tipo; ocupado, é `tipo:item`. */
const idDoLugar = (kind: Item['kind'], item?: Item) => item ? kind + ':' + item.id : kind

/**
 * Uma arma por lugar e sempre um vago, porque o livro não limita as armas em uso; um escudo e uma armadura.
 * Sem a conta de mãos: o livro não diz quantas cada arma ocupa.
 */
export function equipado(s: Sheet): { lugares: LugarEquipado[]; defesa: number } {
  const { attacks, defense } = calculate(s)
  const dados = (x: Item) => {
    const ataque = attacks.find(a => a.id === x.id)
    if (ataque) return [damageText(ataque), ataque.damageType?.trim()].filter(Boolean).join(' ')
    return x.kind === 'armor' || x.kind === 'shield' ? comSinal(x.defense ?? 0) + ' na Defesa' : undefined
  }
  const lugar = (kind: Item['kind'], x?: Item): LugarEquipado => ({
    id: idDoLugar(kind, x), tipo: TIPOS_DE_ITEM.para(kind), rotulo: ROTULOS[kind],
    item: x && { id: x.id, nome: x.name, dados: dados(x), semProficiencia: semProficiencia(s, x) },
  })
  const emUso = (kind: Item['kind']) => s.items.filter(x => x.equipped && x.kind === kind).map(x => lugar(kind, x))
  const ouVago = (kind: Item['kind']) => { const usados = emUso(kind); return usados.length ? usados : [lugar(kind)] }
  const [primeira, ...armas] = [...emUso('weapon'), lugar('weapon')]
  return { lugares: [primeira, ...ouVago('shield'), ...ouVago('armor'), ...armas, ...emUso('kit'), ...emUso('item')], defesa: defense }
}
const partesDoLugar = (lugar: string) => {
  const [kind, ...id] = lugar.split(':')
  return { kind: kind as Item['kind'], item: id.join(':') || undefined }
}
/** Os itens guardados que cabem no lugar. */
export const opcoesDoLugar = (s: Sheet, lugar: string) => s.items
  .filter(x => !x.equipped && x.kind === partesDoLugar(lugar).kind)
  .map(x => ({ id: x.id, nome: x.name.trim() || 'Sem nome', frase: ouNada(x.description) }))
const porEmUso = (itens: Item[], id: string, equipped: boolean) => {
  const i = itens.findIndex(x => x.id === id)
  return i < 0 ? itens : editItem(itens, i, { equipped })
}
export const usarItem = (s: Sheet, id: string, emUso: boolean): Pick<Sheet, 'items'> => ({ items: porEmUso(s.items, id, emUso) })
/** Tira o que está no lugar e, com `novo`, põe o outro. */
export function trocarNoLugar(s: Sheet, lugar: string, novo?: string): Pick<Sheet, 'items'> {
  const { item } = partesDoLugar(lugar)
  const livres = item ? porEmUso(s.items, item, false) : s.items
  return { items: novo ? porEmUso(livres, novo, true) : livres }
}

/** Quanto o implante tira do limite: a diferença entre a ficha com ele e sem ele. */
const custoDoImplante = (s: Sheet, id: string) =>
  calculate({ ...s, implants: sem(s.implants, id) }).maxOverload - calculate(s).maxOverload
/** Sem `arte`: a ficha não diz de que parte do corpo é o implante, e a peça usa o módulo comum. */
export const implantes = (s: Sheet): Pick<PropsBaiaDeImplantes, 'limite' | 'usada'> & { implantes: Implante[] } => ({
  limite: calculate(s).maxOverload, usada: s.overload,
  implantes: s.implants.map(x => ({
    id: x.id, nome: x.name, instalado: x.installed, custo: custoDoImplante(s, x.id),
    detalhe: [x.installed ? 'Instalado há ' + x.days + (x.days === 1 ? ' dia' : ' dias') : 'Fora do corpo', x.cybernetic && 'cibernético'].filter(Boolean).join(', '),
  })),
})
export const removerImplante = (s: Sheet, id: string): Pick<Sheet, 'implants'> => ({ implants: sem(s.implants, id) })

const NOME_DO_MOVIMENTO = { entrada: 'Entrada', saida: 'Saída' } as const
/** O texto da ação no histórico. O motivo volta dele no extrato. */
export const acaoDoMovimento = ({ tipo, valor, motivo }: Pick<MovimentoDeDinheiro, 'tipo' | 'valor' | 'motivo'>) =>
  NOME_DO_MOVIMENTO[tipo] + ' de ' + valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + (motivo.trim() && ' · ' + motivo.trim())
export const movimentar = (s: Sheet, m: MovimentoDeDinheiro): { ficha: Sheet; acao: string } =>
  ({ ficha: applyResources(s, { money: m.tipo === 'saida' ? -m.valor : m.valor }), acao: acaoDoMovimento(m) })

const motivoDaAcao = (acao: string) => /^(?:Entrada|Saída) de [\d.,]+ · (.+)$/s.exec(acao)?.[1] ?? acao
/** O extrato da API no recibo, do mais novo para o mais velho, terminando no saldo com que a ficha começou. */
export const recibo = ({ initial, entries }: Extrato): LancamentoDeDinheiro[] => [
  ...entries.map(e => ({
    id: e.id, motivo: motivoDaAcao(e.action) + (e.undone ? ' (desfeito)' : ''), valor: e.amount,
    antes: Math.round((e.balance - e.amount) * 100) / 100,
  })),
  ...(initial ? [{ id: 'inicial', motivo: 'Saldo inicial', valor: initial }] : []),
]
