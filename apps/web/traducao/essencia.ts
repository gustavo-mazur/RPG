import { effects, forms, ranges, times } from '@rpg/catalog'
import {
  addableEffects, calculate, cardSign, cardUse, castCost, manifestationSign, manifestationUse, prepareCast, type CastForm,
} from '@rpg/rules'
import type { Manifestation, Sheet } from '@rpg/schemas'
import type {
  Desfecho, ItemDaRoleta, PecaDaBancada, PropsBancada, PropsFichaDeConjuracao, PropsManifestacao, PropsRoletaDaEssencia, Tecnica,
} from '@rpg/ui/src/dossie'
import { comSinal, faltaPe, ouNada, sem, trocar } from './texto'
import { DESFECHOS, desenhoDoSinal, ICONES_DE_EFEITO, ICONES_DE_FORMA, RESOLUCOES } from './vocabulario'

/** O sinal do personagem, para o verso das cartas e a roleta. */
export const motivoDaFicha = (s: Sheet) => desenhoDoSinal(cardSign(s))
export const motivoDaManifestacao = (t: Manifestation) => desenhoDoSinal(manifestationSign(t))

const semParenteses = (nome: string) => nome.split(' (')[0]
const semAcao = (nome: string) => nome.replace(/^Ação (de )?(.)/, (_, _de, letra: string) => letra.toUpperCase())
const peca = <T extends { id: string; name: string }>(x: T) => ({ id: x.id, nome: x.name })
const forma = (f: typeof forms[number]) => ({ ...peca(f), nomeCurto: f.name.includes(' / ') ? f.name.split(' / ')[0] : undefined, icone: ICONES_DE_FORMA.para(f.id) })
const efeito = (e: typeof effects[number]) => ({ ...peca(e), icone: ICONES_DE_EFEITO.para(e.id) })
const naBancada = ({ id, nome, nomeCurto, icone }: ItemDaRoleta): PecaDaBancada => ({ id, nome: nomeCurto ?? nome, icone })

/** Sem efeito primário escrito, a íris fica fechada. O giro da roleta é da tela. */
export function roleta(s: Sheet): Pick<PropsRoletaDaEssencia,
'conceito' | 'formaPrimaria' | 'efeitoPrimario' | 'motivo' | 'formas' | 'efeitos' | 'vagasDeForma' | 'vagasDeEfeito'> {
  const e = s.essence
  return {
    conceito: ouNada(e.concept), formaPrimaria: ouNada(e.primaryForm), efeitoPrimario: ouNada(e.primaryEffect),
    motivo: ouNada(e.primaryEffect) && motivoDaFicha(s),
    formas: forms.filter(f => e.forms.includes(f.id)).map(forma), efeitos: effects.filter(x => e.effects.includes(x.id)).map(efeito),
    vagasDeForma: forms.length - e.forms.length, vagasDeEfeito: Math.max(0, calculate(s).maxEffects - e.effects.length),
  }
}
/** O que ainda não é conhecido, para escolher ao tocar numa vaga. */
export const formasQueFaltam = (s: Sheet) => forms.filter(f => !s.essence.forms.includes(f.id)).map(f => ({ ...forma(f), frase: f.description }))
export const efeitosQueFaltam = (s: Sheet) => effects.filter(e => !s.essence.effects.includes(e.id)).map(e => ({ ...efeito(e), frase: e.description }))
const alternar = (ids: readonly string[], id: string) => ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]
export const alternarForma = (s: Sheet, id: string): Pick<Sheet, 'essence'> => ({ essence: { ...s.essence, forms: alternar(s.essence.forms, id) } })
export const alternarEfeito = (s: Sheet, id: string): Pick<Sheet, 'essence'> => ({ essence: { ...s.essence, effects: alternar(s.essence.effects, id) } })

export type TipoDePeca = 'forma' | 'efeito'
/** O que o livro diz de uma forma ou de um efeito, e as manifestações que o usam. */
export function textoDaPeca(s: Sheet, tipo: TipoDePeca, id: string) {
  const x = tipo === 'forma' ? forms.find(f => f.id === id)! : effects.find(e => e.id === id)!
  const usa = s.manifestations.filter(t => tipo === 'forma' ? t.form === id : t.effects.some(e => e === id))
  return {
    nome: x.name, texto: x.description, exemplos: x.examples, pagina: x.page, replicacao: 'replication' in x ? String(x.replication) : undefined,
    emUso: usa.map(t => t.name.trim() || 'Sem nome'),
  }
}
export type CampoDaIdentidade = 'concept' | 'primaryForm' | 'primaryEffect'
export const mudarIdentidade = (s: Sheet, campo: CampoDaIdentidade | 'description', valor: string): Pick<Sheet, 'essence'> =>
  ({ essence: { ...s.essence, [campo]: valor } })
/** Ao lado do título. As formas não têm limite próprio; os efeitos, sim. */
export const resumoDaEssencia = (s: Sheet) => [`Efeitos ${s.essence.effects.length} de ${calculate(s).maxEffects}`]

export type ManifestacaoDaFicha = Pick<PropsManifestacao, 'nome' | 'frase' | 'motivo' | 'custo' | 'campos' | 'falta'> & {
  id: string
  /** Por que o custo é "?". Vazio quando dá para usar. */
  erros: readonly string[]
}
/** Custo que não fecha, por falta do subtotal ou por erro na técnica, chega nulo e trava a peça. */
/** `pe` é quanto há para gastar: no rascunho, o máximo, porque a ficha só recebe os PE ao entrar em jogo. */
export const manifestacoes = (s: Sheet, pe = s.pe): ManifestacaoDaFicha[] => s.manifestations.map(t => {
  const { cost, errors } = manifestationUse(s, t)
  const campos = [
    { rotulo: 'Alcance', valor: ranges.find(x => x.id === t.range)?.name }, { rotulo: 'Tempo', valor: times.find(x => x.id === t.time)?.name },
    { rotulo: 'Dano', valor: ouNada(t.damage) },
  ].filter((c): c is { rotulo: string; valor: string } => !!c.valor)
  return {
    id: t.id, nome: t.name, frase: ouNada(t.description), motivo: motivoDaManifestacao(t), custo: cost, campos,
    falta: cost !== null && cost > pe ? faltaPe(cost - pe) : undefined, erros: errors,
  }
})

/** Um principal e dois adicionais (p. 46). */
const ENCAIXES = 3
export const tecnica = (t: Manifestation): Tecnica => ({
  nome: t.name, descricao: t.description, forma: t.form || null,
  efeitos: Array.from({ length: ENCAIXES }, (_, i) => t.effects[i] ?? null),
  tempo: t.time, alcance: t.range, resolucao: t.resolution, dano: t.damage, complexa: t.complex, subtotal: t.subtotal,
})
/** A ficha guarda os efeitos em fila, sem buraco: ao tirar o principal, o primeiro adicional assume. */
export function mudancaDaTecnica(m: Partial<Tecnica>): Partial<Manifestation> {
  const nova: Partial<Manifestation> = {}
  if (m.nome !== undefined) nova.name = m.nome
  if (m.descricao !== undefined) nova.description = m.descricao
  if (m.forma !== undefined) nova.form = m.forma ?? ''
  if (m.efeitos !== undefined) nova.effects = m.efeitos.filter(id => id !== null)
  if (m.tempo !== undefined) nova.time = m.tempo
  if (m.alcance !== undefined) nova.range = m.alcance
  if (m.resolucao !== undefined) {
    if (!(m.resolucao in RESOLUCOES)) throw new Error('Sem tradução em resoluções: ' + m.resolucao)
    nova.resolution = m.resolucao as Manifestation['resolution']
  }
  if (m.dano !== undefined) nova.damage = m.dano
  if (m.complexa !== undefined) nova.complex = m.complexa
  if (m.subtotal !== undefined) nova.subtotal = m.subtotal
  return nova
}
/** Troca a que está na ficha ou, se ela não estiver, põe no fim. */
export const guardarManifestacao = (s: Sheet, t: Manifestation): Pick<Sheet, 'manifestations'> => ({
  manifestations: s.manifestations.some(x => x.id === t.id) ? trocar(s.manifestations, t.id, t) : [...s.manifestations, t],
})
export const excluirManifestacao = (s: Sheet, id: string): Pick<Sheet, 'manifestations'> => ({ manifestations: sem(s.manifestations, id) })
/** Ainda fora da ficha. Nasce com a primeira forma e o primeiro efeito conhecidos. */
export const novaManifestacao = (s: Sheet, id: string): Manifestation => ({
  id, name: '', description: '', form: s.essence.forms[0] ?? '', effects: s.essence.effects.slice(0, 1),
  time: 'padrao', range: 'curto', resolution: 'direct', complex: false, subtotal: null, damage: '',
})

export function bancada(s: Sheet, t: Manifestation): Omit<PropsBancada, 'aoMudar' | 'aoUsar' | 'aoExcluir' | 'disabled' | 'confirmando'> {
  const c = castCost(s, t)
  // O que está encaixado aparece mesmo que o personagem não o conheça mais: o erro diz o que há.
  const cabem = (i: number) => {
    const livres = addableEffects(s, { ...t, effects: t.effects.filter((_, j) => j !== i) }).map(e => e.id)
    return effects.filter(e => livres.includes(e.id) || e.id === t.effects[i]).map(e => naBancada(efeito(e)))
  }
  const conta = [{ rotulo: 'Tempo', valor: comSinal(c.time) }, { rotulo: 'Alcance', valor: comSinal(c.range) }]
  if (c.total !== null && c.total > t.subtotal! + c.time + c.range) conta.push({ rotulo: 'Mínimo', valor: c.total + ' PE' })
  return {
    tecnica: tecnica(t), sinal: motivoDaManifestacao(t), custo: c.total, dt: c.dt, conta, erros: c.errors,
    formas: forms.filter(f => s.essence.forms.includes(f.id) || f.id === t.form).map(f => naBancada(forma(f))),
    efeitos: Array.from({ length: ENCAIXES }, (_, i) => cabem(i)),
    tempos: times.map(x => ({ id: x.id, nome: semAcao(x.name), modificador: comSinal(x.modifier) })),
    alcances: ranges.map(x => ({ id: x.id, nome: semParenteses(x.name), modificador: comSinal(x.modifier) })),
    resolucoes: Object.entries(RESOLUCOES).map(([id, { nome }]) => ({ id, nome })), nota: RESOLUCOES[t.resolution].nota,
  }
}

export const desfechoDaRegra = (desfecho: Desfecho): Pick<CastForm, 'outcome'> => ({ outcome: DESFECHOS.de(desfecho) })
export const alternarCarta = (form: CastForm, id: string): Pick<CastForm, 'cards'> => ({ cards: alternar(form.cards, id) })

/** A conjuração em preparo. Sem manifestação, a ficha fica vazia. */
export function fichaDeConjuracao(s: Sheet, t: Manifestation | undefined, form: CastForm):
Pick<PropsFichaDeConjuracao, 'nome' | 'dt' | 'parcelas' | 'total' | 'desfecho' | 'pe' | 'falta'> {
  const desfecho = DESFECHOS.para(form.outcome)
  if (!t) return { nome: '', dt: null, parcelas: [], total: 0, desfecho, pe: { antes: s.pe, depois: null } }
  const c = prepareCast(s, t, form)
  const cartas = c.cards.map(id => s.cards.find(x => x.id === id)!)
  return {
    nome: t.name.trim() || 'Sem nome', dt: c.dt, desfecho, total: c.spend ?? 0,
    parcelas: c.total === null ? [] : [
      { nome: 'Técnica', valor: c.total - c.cardCost },
      ...cartas.map(x => ({ nome: x.name.trim() || 'Sem nome', valor: cardUse(s, x, form.awake).cost ?? 0 })),
    ],
    pe: { antes: s.pe, depois: c.ready ? s.pe - c.spend! : null },
    falta: c.errors[0] ?? (c.affordable ? undefined : faltaPe(c.total! - s.pe)),
  }
}
