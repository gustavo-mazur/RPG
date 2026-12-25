import { aspects, attributes, effects, forms, skills } from '@rpg/catalog'
import { calculate } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { atributosDaFicha } from './atributos'
import { habilidades } from './habilidades'
import { nomeEm, proficienciasDaFicha } from './mochila'
import { ETAPAS, pendencias } from './pendencias'

type Linha = { rotulo: string; valor: string }
export type BlocoDaRevisao = {
  /** De 1 a 6. */
  etapa: number
  nome: string
  /** O que falta nesta etapa. */
  faltas: string[]
  /** Nome curto e número, lado a lado. */
  numeros?: Linha[]
  linhas?: Linha[]
  /** Nomes escolhidos, em colunas. */
  lista?: { nome: string; nota?: string }[]
}

const nada = 'Nada escolhido'
const nomes = (lista: readonly { name: string }[]) => lista.map(x => x.name.trim() || 'Sem nome').join(', ') || 'Nenhum'
const doCatalogo = (catalogo: readonly { id: string; name: string }[], ids: readonly string[]) => nomes(catalogo.filter(x => ids.includes(x.id)))

/** O resumo de cada etapa, na ordem, com o que falta nela. */
export function revisao(s: Sheet): BlocoDaRevisao[] {
  const faltas = pendencias(s), e = s.essence
  const partes: Omit<BlocoDaRevisao, 'etapa' | 'nome' | 'faltas'>[] = [
    { linhas: [
      { rotulo: 'Nome', valor: s.name.trim() || nada }, { rotulo: 'Jogador', valor: s.player.trim() || nada },
      { rotulo: 'Patente', valor: s.rank.trim() || nada }, { rotulo: 'Esquadrão', valor: s.squad.trim() || nada },
      { rotulo: 'Motivação', valor: s.motivation.trim() || nada },
    ] },
    { numeros: [
      ...atributosDaFicha(s).map((a, i) => ({ rotulo: attributes[i].name, valor: String(a.valor) })),
      ...aspects.map(a => ({ rotulo: a.name, valor: String(s.aspects[a.id]) })),
    ], linhas: [{ rotulo: 'Sobrecarga por', valor: nomeEm(attributes.map(a => ({ id: a.id, nome: a.name })), s.overloadAttribute) ?? nada }] },
    { lista: s.skills.map(x => ({ nome: skills.find(k => k.id === x.id)!.name, nota: x.grade === 2 ? 'grau 2' : undefined })) },
    { lista: habilidades(s).map(h => ({ nome: h.nome, nota: h.vinculo })) },
    { linhas: [
      { rotulo: 'Conceito', valor: e.concept.trim() || nada },
      { rotulo: 'Primários', valor: [e.primaryForm, e.primaryEffect].map(x => x.trim()).filter(Boolean).join(', ') || nada },
      { rotulo: 'Formas', valor: doCatalogo(forms, e.forms) }, { rotulo: 'Efeitos', valor: doCatalogo(effects, e.effects) },
      { rotulo: 'Cartas', valor: nomes(s.cards) }, { rotulo: 'Manifestações', valor: nomes(s.manifestations) },
    ] },
    { linhas: [
      { rotulo: 'Em uso', valor: nomes(s.items.filter(x => x.equipped)) }, { rotulo: 'Guardados', valor: nomes(s.items.filter(x => !x.equipped)) },
      { rotulo: 'Implantes', valor: nomes(s.implants) },
      { rotulo: 'Proficiências', valor: proficienciasDaFicha(s).join(', ') || 'Nenhuma' }, { rotulo: 'Dinheiro', valor: s.money.toLocaleString('pt-BR') },
    ] },
  ]
  return partes.map((parte, i) => ({ etapa: i + 1, nome: ETAPAS[i].nome, faltas: faltas.filter(f => f.etapa === i + 1).map(f => f.texto), ...parte }))
}

/** O que a ficha avisa sem impedir a conclusão. */
export const avisosDaFicha = (s: Sheet): string[] => [...new Set(calculate(s).warnings)]

/** Com quanto a ficha entra em jogo, ou volta a ele. */
export function comoComeca(s: Sheet, reaberta: boolean) {
  const { maxPv, maxPe } = calculate(s)
  return reaberta ? `A ficha volta ao jogo com até ${maxPv} PV e ${maxPe} PE, mantendo o dano, os PE gastos e a Sobrecarga.`
    : `Você começa com ${maxPv} PV, ${maxPe} PE e zero de Sobrecarga.`
}
