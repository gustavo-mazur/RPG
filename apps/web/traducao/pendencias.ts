import { creationIssues, creationStep, type Place } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import type { Etapa, ItemPendente } from '@rpg/ui/src/dossie'

/** As etapas da criação, na ordem. A última é a revisão. */
export const ETAPAS = [
  { id: 'perfil', nome: 'Perfil' }, { id: 'atributos', nome: 'Atributos e aspectos' }, { id: 'pericias', nome: 'Perícias' },
  { id: 'habilidades', nome: 'Habilidades' }, { id: 'essencia', nome: 'Essência e cartas' }, { id: 'equipamentos', nome: 'Equipamentos' },
  { id: 'revisao', nome: 'Revisão' },
] as const
export const NOMES_DAS_ETAPAS: readonly string[] = ETAPAS.map(e => e.nome)

/** O que falta, com a etapa contada de 1 e o lugar da ficha onde se resolve. `emJogo` é a ficha já concluída. */
export const pendencias = (s: Sheet, emJogo = false): (ItemPendente & { lugar: Place })[] =>
  creationIssues(s, emJogo).map(({ place, message }) =>
    ({ id: place + ':' + message, etapa: creationStep[place] + 1, texto: message, lugar: place }))

/** O trilho. `alcancada` é a etapa mais longe a que a pessoa chegou, de 1 a 7: depois dela, tudo está a fazer. */
export function etapas(s: Sheet, alcancada: number): Etapa[] {
  const faltas = pendencias(s)
  return ETAPAS.map(({ id, nome }, i) => {
    const etapa = i + 1, faltam = faltas.filter(p => p.etapa === etapa).length
    if (etapa > alcancada || (id === 'revisao' && faltas.length)) return { id, nome, situacao: 'a-fazer' }
    return faltam ? { id, nome, situacao: 'falta', faltam } : { id, nome, situacao: 'completa' }
  })
}
