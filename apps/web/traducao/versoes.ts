import type { Sheet } from '@rpg/schemas'
import type { Campo } from '../ficha/versoes'

const NOMES: Record<Campo, string> = {
  name: 'Nome', player: 'Jogador', motivation: 'Motivação', rank: 'Patente', squad: 'Esquadrão', level: 'Nível',
  attributes: 'Atributos', aspects: 'Aspectos', peAttribute: 'Atributo de PE', overloadAttribute: 'Atributo de Sobrecarga',
  chosenAspects: 'Aspectos de treinamento', skills: 'Perícias', abilities: 'Habilidades', items: 'Itens', implants: 'Implantes',
  proficiencies: 'Proficiências', trained: 'Proficiências', essence: 'Essência', cards: 'Cartas', manifestations: 'Manifestações',
  conditions: 'Condições', adjustments: 'Ajustes da mesa', defenseModifier: 'Ajuste de Defesa', capacity: 'Capacidade de carga',
  pv: 'PV', pe: 'PE', overload: 'Sobrecarga', money: 'Dinheiro', round: 'Rodada',
}
export type Diferenca = { nome: string; /** Só quando o valor cabe em uma linha. */ valores?: { servidor: string; aqui: string } }

const curto = (valor: unknown) => typeof valor === 'number' ? String(valor)
  : typeof valor === 'string' && valor.length <= 40 ? valor.trim() || 'vazio' : undefined

/** As partes da ficha em que as duas versões discordam, com o valor de cada uma quando ele é curto. */
export function diferencas(servidor: Sheet, aqui: Sheet, campos: readonly Campo[]): Diferenca[] {
  const lista = new Map<string, Diferenca>()
  for (const campo of campos) {
    const la = curto(servidor[campo]), ca = curto(aqui[campo])
    lista.set(NOMES[campo], { nome: NOMES[campo], ...(la !== undefined && ca !== undefined && { valores: { servidor: la, aqui: ca } }) })
  }
  return [...lista.values()]
}
export const nomesDosCampos = (campos: readonly Campo[]) => [...new Set(campos.map(campo => NOMES[campo]))].join(', ')
