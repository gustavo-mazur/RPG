import { abilities, aspects, attributes, skills } from '@rpg/catalog'
import { calculate, fitSkills, formulas, numberParts, sectionErrors, testAttributes, trainingAspects, type SkillSlot } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import type { Aspecto, NomeAtributo, OpcaoDeEscolha } from '@rpg/ui/src/dossie'
import { pendencias } from './pendencias'
import { comSinal } from './texto'
import { ASPECTOS_DA_PECA, ATRIBUTOS_DA_PECA } from './vocabulario'

const nomeDe = (lista: readonly { id: string; name: string }[], id: string) => lista.find(x => x.id === id)!.name

// ---- Números

const TOTAIS = [['pv', 'PV máx.', 'maxPv'], ['pe', 'PE máx.', 'maxPe'], ['overload', 'Sobrecarga máx.', 'maxOverload'], ['defense', 'Defesa', 'defense']] as const
/** Os quatro totais, um a um. */
export function totais(s: Sheet) {
  const c = calculate(s)
  return TOTAIS.map(([, nome, campo]) => ({ nome, valor: c[campo] }))
}
/** Os quatro totais durante a edição: "PV máx. 17 → 21", ou só o valor quando nada muda. */
export function totaisDaEdicao(antes: Sheet, depois: Sheet): string[] {
  const a = calculate(antes), d = calculate(depois)
  return TOTAIS.map(([, nome, campo]) => `${nome} ${a[campo]}${a[campo] === d[campo] ? '' : ' → ' + d[campo]}`)
}

export type Conta = { id: string; nome: string; total: string; parcelas: { nome: string; valor: string; pagina?: number }[]; nota?: string }
const CONTAS = [
  ['pv', 'PV máximos'], ['pe', 'PE máximos'], ['overload', 'Limite de Sobrecarga'], ['defense', 'Defesa'],
  ['dodge', 'Esquiva'], ['block', 'Bloqueio'], ['movement', 'Deslocamento'],
] as const
/** De onde vem cada número. O Ser é uma média, e por isso leva a conta por extenso. */
export function contas(s: Sheet): Conta[] {
  const c = calculate(s), pagas: Partial<Record<string, number | null>> = { dodge: c.dodgeBoosted, block: c.blockBoosted }
  const ser = formulas(s).find(f => f.id === 'ser')!
  return [...CONTAS.map(([id, nome]): Conta => {
    const { total, parts } = numberParts(s, id), paga = pagas[id]
    return {
      id, nome, total: total + (id === 'movement' ? ' m' : ''),
      // Ajuste escrito à mão não tem página.
      parcelas: parts.map(p => ({ nome: p.name, valor: comSinal(p.value), pagina: p.page || undefined })),
      nota: paga == null ? undefined : `Pagando 1 PE: ${paga}`,
    }
  }), { id: 'ser', nome: 'Ser', total: String(ser.total), parcelas: [], nota: ser.text }]
}

// ---- Edição

/**
 * Junta a mudança e encaixa as perícias de novo nas vagas, que dependem da Cognição e dos aspectos.
 * Se o encaixe novo impedir de salvar o que antes dava, as vagas ficam como estavam.
 */
export function comVagas(original: Sheet, nova: Sheet): Sheet {
  const encaixada = { ...nova, skills: fitSkills(nova).skills }
  const erros = (s: Sheet) => sectionErrors(original, s, 'character').length
  return erros(encaixada) > erros(nova) ? nova : encaixada
}

const VAGAS: Record<SkillSlot['source'], string> = { combat: 'Combate', defense: 'Defesa', aspect: 'Aspectos', free: 'Livres' }
export const vagasDaEdicao = (s: Sheet) => fitSkills(s).slots.map(({ source, used, max }) => ({ id: source, nome: VAGAS[source], usadas: used, total: max }))
/** Quantas perícias estão em grau 2, de duas (p. 13). */
export const emGrau2 = (s: Sheet) => s.skills.filter(x => x.grade === 2).length

/** Os três aspectos que treinam perícias. Só os empatados são escolha. */
export function treinamento(s: Sheet) {
  const { fixed, tied, selected, open, canToggle } = trainingAspects(s)
  return {
    fixos: fixed.map(id => nomeDe(aspects, id)), faltam: open,
    empatados: tied.map(id => ({ aspecto: ASPECTOS_DA_PECA.para(id), nome: nomeDe(aspects, id), escolhido: selected.includes(id), pode: canToggle(id) })),
    todos: selected.map(id => nomeDe(aspects, id)),
  }
}
export function alternarTreino(s: Sheet, aspecto: Aspecto): Pick<Sheet, 'chosenAspects'> {
  const id = ASPECTOS_DA_PECA.de(aspecto), { selected } = trainingAspects(s)
  return { chosenAspects: selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id] }
}

/** O que falta em uma habilidade aprendida, como a pendência escreve. */
export const faltaNaHabilidade = (s: Sheet, nome: string) =>
  pendencias(s, true).filter(p => p.lugar === 'abilities' && p.texto.includes(nome)).map(p => p.texto).join(' ') || undefined

/** Com o que a habilidade se liga, e as opções. Nulo nas que não se ligam a nada. `chave` é a de `habilidades`. */
export function vinculos(s: Sheet, chave: string): { alvo: 'carta' | 'manifestação'; atual?: string; opcoes: OpcaoDeEscolha[] } | null {
  const i = s.abilities.findIndex((a, n) => n + ':' + a.id === chave), habilidade = s.abilities[i]
  const nome = (x: { name: string }) => x.name.trim() || 'Sem nome'
  if (habilidade?.id === 'despertar-simples')
    return { alvo: 'manifestação', atual: habilidade.target, opcoes: s.manifestations.map(m => ({ id: m.id, nome: nome(m) })) }
  if (habilidade?.id !== 'afinidade' && habilidade?.id !== 'eficiencia') return null
  const afinidade = habilidade.id === 'afinidade'
  const usadas = s.abilities.filter((a, n) => n !== i && a.id === 'afinidade').map(a => a.target)
  return {
    alvo: 'carta', atual: habilidade.target,
    opcoes: s.cards.filter(c => c.known).map(c => ({
      id: c.id, nome: nome(c),
      indisponivel: !afinidade ? undefined : !s.essence.suits.includes(c.suit) ? 'naipe não dominado' : usadas.includes(c.id) ? 'já escolhida' : undefined,
    })),
  }
}

// ---- Textos do livro

export const textoDoAtributo = (atributo: NomeAtributo) => attributes.find(a => a.id === ATRIBUTOS_DA_PECA.de(atributo))!
export const textoDoAspecto = (aspecto: Aspecto) => {
  const id = ASPECTOS_DA_PECA.de(aspecto), { name, description, page } = aspects.find(a => a.id === id)!
  return { nome: name, texto: description, pagina: page, pericias: skills.filter(x => x.aspects.includes(id)).map(x => x.name) }
}
export const paginaDaHabilidade = (id: string) => abilities.find(a => a.id === id)!.page
export const textoDaPericia = (id: string) => {
  const { name, description, page, aspects: treinam } = skills.find(x => x.id === id)!
  return {
    nome: name, texto: description, pagina: page,
    atributos: testAttributes(id).filter(a => a.base).map(a => a.name), aspectos: treinam.map(a => nomeDe(aspects, a)),
  }
}
