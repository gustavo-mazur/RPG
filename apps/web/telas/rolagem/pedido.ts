import { abilities, skills } from '@rpg/catalog'
import {
  attackTest, calculate, damageText, grade, openActiveDefense, openWithAbility, paidDefense, paidInRoll, testAttributes, unarmedTest,
  type Attack, type RollState, type RollTest,
} from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import { comSinal } from '../../traducao/texto'

/** O que se rola. Os ids são os da ficha; em `ataque`, `desarmado` é o golpe sem arma. */
export type PedidoDeRolagem =
  | { tipo: 'livre' }
  | { tipo: 'pericia'; id: string }
  | { tipo: 'ataque'; id: string }
  /** Defesa ativa. */
  | { tipo: 'reacao'; id: 'reflexos' | 'resistencia' }
  /** "Usar" uma habilidade. A paga na rolagem abre o teste com a opção marcada. */
  | { tipo: 'habilidade'; id: string }
  | { tipo: 'manifestacao'; id: string }

export type TesteDaMesa = {
  tipo: 'pericia' | 'ataque'
  /** Onde a rolagem espera, na sessão da ficha. */
  chave: string
  teste: RollTest
  titulo: string
  /** Dano da arma, como "1d6 +2 cortante". */
  dano?: string
  arma?: Attack
  reacao?: 'reflexos' | 'resistencia'
}
/** O uso de habilidade e a conjuração também esperam na sessão. */
export const chaveDaHabilidade = (id: string) => 'mesa:habilidade:' + id
/** O teste de toda manifestação (p. 51). */
export const TESTE_DA_CONJURACAO: RollTest = { id: 'conjuracao', initial: 'ser' }
export const chaveDaManifestacao = (id: string) => 'mesa:manifestacao:' + id

const REACOES = { reflexos: 'Esquivar', resistencia: 'Bloquear' }
const daPericia = (id: string): TesteDaMesa | null => {
  const pericia = skills.find(s => s.id === id)
  return pericia ? { tipo: 'pericia', chave: 'mesa:pericia:' + id, teste: { id }, titulo: pericia.name } : null
}
function doAtaque(s: Sheet, id: string): TesteDaMesa | null {
  // O livro não define o dano base desarmado (p. 4).
  if (id === 'desarmado') return { tipo: 'ataque', chave: 'mesa:ataque:desarmado', teste: unarmedTest, titulo: 'Atacar desarmado', dano: 'a definir com o mestre' }
  const arma = calculate(s).attacks.find(a => a.id === id)
  return arma ? {
    tipo: 'ataque', chave: 'mesa:ataque:' + id, teste: attackTest(arma), titulo: 'Atacar com ' + (arma.name.trim() || 'arma sem nome'),
    dano: [damageText(arma), arma.damageType?.trim().toLowerCase()].filter(Boolean).join(' '), arma,
  } : null
}
/** O teste do pedido, ou nulo quando a perícia ou a arma não existe mais. */
export const testeDoPedido = (s: Sheet, pedido: PedidoDeRolagem): TesteDaMesa | null =>
  pedido.tipo === 'pericia' ? daPericia(pedido.id)
    : pedido.tipo === 'reacao' ? { tipo: 'pericia', chave: 'mesa:reacao:' + pedido.id, teste: { id: pedido.id }, titulo: REACOES[pedido.id], reacao: pedido.id }
      : pedido.tipo === 'ataque' ? doAtaque(s, pedido.id) : null

export const nomeDaPericia = (id: string) => skills.find(x => x.id === id)!.name
export const nomeDaHabilidade = (id: string) => abilities.find(a => a.id === id)!.name
export const periciaEGrau = (s: Sheet, id: string) => nomeDaPericia(id) + ', ' + (grade(s, id) ? 'grau ' + grade(s, id) : 'sem treino')

type Preparo = (estado: RollState) => RollState
export type Destino = { nome: string; pedido: PedidoDeRolagem; preparar?: Preparo }

const testesComAtributo = (s: Sheet, atributo: string): Destino[] => {
  // Mudar o atributo não pode apagar dados já jogados.
  const preparar: Preparo = r => r.values.length ? r : { ...r, attribute: atributo }
  return [
    ...ataquesComo(s, preparar),
    ...skills.filter(p => testAttributes(p.id).some(a => a.id === atributo && a.base)).map((p): Destino => ({ nome: p.name, pedido: { tipo: 'pericia', id: p.id }, preparar })),
  ]
}
const ataquesComo = (s: Sheet, preparar: Preparo): Destino[] => ['desarmado', ...calculate(s).attacks.map(a => a.id)]
  .map(id => ({ nome: doAtaque(s, id)!.titulo, pedido: { tipo: 'ataque', id }, preparar }))

/**
 * Para onde leva uma habilidade paga na rolagem, conforme a opção. Vazio quando ela é paga ao usar.
 * Forçar Limites entra aqui por decisão do dono: a rerrolagem a mais é cobrada só quando acontece (p. 33).
 */
export function destinos(s: Sheet, id: string, opcao: number): Destino[] {
  const paga = paidInRoll(id)
  const preparar: Preparo = r => openWithAbility(r, id, opcao)
  if (paga?.kind === 'test') return [{ nome: nomeDaPericia(paga.skill), pedido: { tipo: 'reacao', id: paga.skill as 'reflexos' }, preparar }]
  if (paga) return ataquesComo(s, preparar)
  if (id === 'forcar-limites') return s.overloadAttribute ? testesComAtributo(s, s.overloadAttribute) : []
  // Usos que o livro resolve com um teste: Tática (p. 31) e Medicina para estabilizar (p. 29).
  if (id === 'analise') return [{ nome: nomeDaPericia('tatica'), pedido: { tipo: 'pericia', id: 'tatica' } }]
  if (id === 'primeiro-socorros' && opcao === 1) {
    return [{ nome: nomeDaPericia('medicina'), pedido: { tipo: 'pericia', id: 'medicina' }, preparar: r => r.values.length ? r : { ...r, opts: { ...r.opts, stabilize: true } } }]
  }
  return []
}
export const prepararReacao: Preparo = openActiveDefense

/** Dados que o próprio uso da habilidade joga: Primeiro Socorros cura 2d6 (p. 29). */
export const dadosDoUso = (id: string, opcao: number): number[] => id === 'primeiro-socorros' && opcao === 0 ? [6, 6] : []

/** A habilidade que deixa defender sem rolar, para quem a tem (p. 29). */
export function defesaSemRolar(s: Sheet, pericia: string) {
  const id = paidDefense[pericia]
  if (!id || !s.abilities.some(a => a.id === id)) return null
  const { dodgeBoosted, blockBoosted, defense } = calculate(s)
  const valor = pericia === 'reflexos' ? dodgeBoosted : blockBoosted
  return {
    id, nome: nomeDaHabilidade(id),
    // Sem treino não há dois dados para a média: o livro não diz o valor.
    efeito: valor === null ? 'Sem treino, o mestre define o valor' : pericia === 'reflexos' ? `Esquiva ${comSinal(valor)}, Defesa ${defense + valor}` : `Dano reduzido em ${valor}`,
  }
}
