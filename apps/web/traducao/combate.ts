import { skills } from '@rpg/catalog'
import {
  attackTest, calculate, damageText, paidDefense, previewResource, succeeds, unarmedDamage, unarmedTest,
  type Resource, type RollPreparation, type RollTest,
} from '@rpg/rules'
import type { Condition, Sheet } from '@rpg/schemas'
import type { CondicaoAtiva, Faces, LaudoDeTeste, NomeIcone, NomeIconeCombate, PropsGolpe, PropsMedidor } from '@rpg/ui/src/dossie'
import { comSinal, sem } from './texto'
import { ALVOS, DURACOES } from './vocabulario'

type Medidor = Omit<PropsMedidor, 'aoDiminuir' | 'aoAumentar'>
/** PV, PE, Sobrecarga e Defesa. As teclas ligam só quando um passo muda mesmo a ficha. */
export function medidores(s: Sheet): { pv: Medidor; pe: Medidor; sobrecarga: Medidor; defesa: number } {
  const c = calculate(s)
  const muda = (recurso: Resource, passo: 1 | -1) => {
    const depois = previewResource(s, recurso, passo)
    return !!depois && depois[recurso] !== s[recurso]
  }
  const medidor = (recurso: Resource, maximo: number): Medidor =>
    ({ valor: s[recurso], maximo, podeDiminuir: muda(recurso, -1), podeAumentar: muda(recurso, 1) })
  return { pv: medidor('pv', c.maxPv), pe: medidor('pe', c.maxPe), sobrecarga: medidor('overload', c.maxOverload), defesa: c.defense }
}

const emVigor = (c: Condition) => c.duration === 'manual' || c.remaining > 0
/** As condições em vigor. A encerrada sai da lista, e a peça arrebenta o cordão. */
export const condicoes = (s: Sheet): CondicaoAtiva[] => s.conditions.filter(emVigor).map(c => ({
  id: c.id, nome: c.name.trim() || 'Sem nome',
  efeito: (c.target ? ALVOS[c.target] + ' ' + comSinal(c.value) : c.description.trim()) || undefined,
  prazo: DURACOES[c.duration](c.remaining), rodadas: c.duration === 'round' ? c.remaining : undefined,
}))
export const removerCondicao = (s: Sheet, id: string): Partial<Sheet> => ({ conditions: sem(s.conditions, id) })

/** `icone` é só o nome do desenho: a tela monta o elemento. `teste` é o que ela rola. */
export type GolpeDaFicha<Icone> = Pick<PropsGolpe, 'nome' | 'detalhe'> & { id: string; icone: Icone; teste: RollTest }

/** O ataque desarmado e as armas em uso. O livro não define o dano base desarmado. */
export function ataques(s: Sheet): GolpeDaFicha<NomeIcone>[] {
  const { strength, adjustments } = unarmedDamage(s)
  return [
    { id: 'desarmado', nome: 'Desarmado', detalhe: 'Dano a definir, ' + comSinal(strength + adjustments), icone: 'desarmado', teste: unarmedTest },
    ...calculate(s).attacks.map(arma => ({
      id: arma.id, nome: arma.name.trim() || 'Sem nome', detalhe: [damageText(arma), arma.damageType?.trim()].filter(Boolean).join(' '),
      icone: 'combate' as const, teste: attackTest(arma),
    })),
  ]
}

const REACOES = [['reflexos', 'Esquivar', 'esquivar'], ['resistencia', 'Bloquear', 'bloquear']] as const
/** As perícias com defesa ativa. Abra a rolagem com `openActiveDefense`. */
export const reacoes = (): GolpeDaFicha<NomeIconeCombate>[] => REACOES.filter(([id]) => id in paidDefense).map(([id, nome, icone]) => ({
  id, nome, icone, detalhe: skills.find(x => x.id === id)!.name + ', defesa ativa', teste: { id },
}))

/** Uma rolagem pronta no papel do teste. Nulo enquanto faltam dados. Com `dt`, diz se passou. */
export function laudo(id: string | number, nome: string, r: RollPreparation, dt: number | null = null): LaudoDeTeste | null {
  if (r.total === null) return null
  return {
    id, nome, total: r.total, ajuste: r.plan.bonus,
    dados: r.plan.dice.map((d, i) => ({ faces: d.faces as Faces, valor: r.values[i], conta: r.selected.includes(i) })),
    veredito: dt === null ? undefined : (succeeds('passive', r.total, dt) ? 'Passou' : 'Não passou') + ' na DT ' + dt,
  }
}
