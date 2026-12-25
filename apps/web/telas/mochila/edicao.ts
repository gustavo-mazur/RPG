import type { Implant, Item, Sheet } from '@rpg/schemas'
import type { EstadoFicha } from '../../ficha/sessao'
import { guardarImplante, guardarItem } from '../../traducao/mochila'

/** Onde a sessão guarda o popup de edição aberto: ele sobrevive à troca de aba, ao conflito e à falta de rede. */
export const NA_MOCHILA = 'mochila:edicao'

/** O que cada popup edita. */
export type Valores = {
  item: Item
  implante: Implant
  proficiencias: Pick<Sheet, 'proficiencies'> & { trained: NonNullable<Sheet['trained']> }
  ajustes: Pick<Sheet, 'adjustments'> & { defenseModifier: number }
  capacidade: Pick<Sheet, 'capacity'>
  /** Só no rascunho: em jogo, o dinheiro passa pela caixa. */
  dinheiro: Pick<Sheet, 'money'>
}
export type Tipo = keyof Valores
/** `antes` é como estava ao abrir. `volta` diz por que o servidor não ficou com ele. */
export type EdicaoDe<T extends Tipo> = { tipo: T; antes: Valores[T]; agora: Valores[T]; novo: boolean; volta?: 'recusada' | 'conflito'; erro?: string }
export type Edicao = { [T in Tipo]: EdicaoDe<T> }[Tipo]

export const edicaoAberta = (espera: EstadoFicha['espera']) => espera[NA_MOCHILA] as Edicao | undefined
export const edicaoMudou = (e: Edicao | undefined) => !!e && (!!e.volta || JSON.stringify(e.antes) !== JSON.stringify(e.agora))

/** O que a edição muda na ficha. */
export function aplicar(s: Sheet, e: Edicao): Partial<Sheet> {
  switch (e.tipo) {
    case 'item': return guardarItem(s, { ...e.agora, name: e.agora.name.trim() })
    case 'implante': return guardarImplante(s, { ...e.agora, name: e.agora.name.trim() })
    case 'proficiencias': return { ...e.agora, proficiencies: e.agora.proficiencies.map(p => p.trim()).filter(Boolean) }
    default: return e.agora
  }
}
export const jaNaFicha = (s: Sheet, e: Edicao) => {
  const nova = aplicar(s, e)
  return (Object.keys(nova) as (keyof Sheet)[]).every(campo => JSON.stringify(nova[campo]) === JSON.stringify(s[campo]))
}

/** O nome no histórico. */
export function nomeDaAcao(e: Edicao) {
  switch (e.tipo) {
    case 'item': return (e.novo ? 'Novo item: ' : 'Editar item: ') + e.agora.name.trim()
    case 'implante': return (e.novo ? 'Novo implante: ' : 'Editar implante: ') + e.agora.name.trim()
    case 'proficiencias': return 'Editar proficiências'
    case 'ajustes': return 'Editar ajustes da mesa'
    case 'dinheiro': return 'Dinheiro inicial: ' + e.agora.money.toLocaleString('pt-BR')
    case 'capacidade': return 'Capacidade da mochila: ' + (e.agora.capacity === null ? 'pendente' : e.agora.capacity.toLocaleString('pt-BR'))
  }
}
/** O que impede salvar, já como a pessoa lê. */
export const falta = (e: Edicao) => (e.tipo === 'item' || e.tipo === 'implante') && !e.agora.name.trim() ? 'Escreva o nome.' : undefined
