import { sheetSchema, type Sheet } from '@rpg/schemas'
import type { Campo } from '../ficha/versoes'
import { ETAPAS, pendencias } from './pendencias'
import { nomesDosCampos } from './versoes'

/** A última etapa, de 1 a 7, em que o rascunho já tem algo escrito. */
export function etapaPreenchida(s: Sheet): number {
  const e = s.essence
  if (s.items.length || s.implants.length || s.trained?.length || s.adjustments.length) return 6
  if ([e.concept, e.description, e.primaryForm, e.primaryEffect].some(x => x.trim())
    || [e.forms, e.effects, e.suits, s.cards, s.manifestations].some(x => x.length)) return 5
  if (s.abilities.length) return 4
  if (s.skills.length) return 3
  const { ser: _, ...atributos } = s.attributes
  return s.overloadAttribute || Object.values(atributos).some(v => v > 1) || Object.values(s.aspects).some(v => v > 0) ? 2 : 1
}

/** O que falta, junto por etapa, só nas que a pessoa já alcançou: o resto ainda está a fazer. */
export function pendenciasPorEtapa(s: Sheet, alcancada: number) {
  const faltas = pendencias(s)
  return ETAPAS.map(({ nome }, i) => ({ lugar: i + 1, nome, textos: faltas.filter(p => p.etapa === i + 1).map(p => p.texto) }))
    .filter(g => g.lugar <= alcancada && g.textos.length)
}

/** O aviso de um valor que a ficha não aceita, ou nulo. Nada fora do limite chega ao servidor. */
export function foraDoLimite(s: Sheet): string | null {
  const lida = sheetSchema.safeParse(s)
  if (lida.success) return null
  const campo = lida.error.issues[0].path[0] as Campo | undefined
  return `Confira ${campo && nomesDosCampos([campo]) || 'a ficha'}: o valor passa do limite.`
}
