import { effects, forms, ranges, times } from '@rpg/catalog'
import { castCost } from '@rpg/rules'
import type { Manifestation, Sheet } from '@rpg/schemas'
import type { PecaDaBancada, Tecnica } from '@rpg/ui/src/dossie/bancada'

/** A galeria faz o papel da tela: monta as opções e a conta com as regras do projeto. */
const sinalizar = (n: number) => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0'
const peca = ({ id, name }: { id: string; name: string }) => ({ id, nome: name.replace(' / Revestimento', ''), icone: id as PecaDaBancada['icone'] })
export const FORMAS = forms.map(peca)
export const EFEITOS = effects.map(peca)

const CURTO: Record<string, string> = { movimento: 'Movimento', livre: 'Livre', padrao: 'Padrão', completa: 'Completa' }
export const TEMPOS = times.map(t => ({ id: t.id, nome: CURTO[t.id] ?? t.name, modificador: sinalizar(t.modifier) }))
export const ALCANCES = ranges.map(r => ({ id: r.id, nome: r.name.split(' (')[0], modificador: sinalizar(r.modifier) }))
export const RESOLUCOES = [{ id: 'passive', nome: 'Passiva' }, { id: 'trajectory', nome: 'Trajetória' }, { id: 'direct', nome: 'Direta' }]
const NOTAS: Record<string, string> = {
  passive: 'Sem alvo que resista: supere ou alcance a DT.',
  trajectory: 'Compare a Conjuração com a Defesa do alvo.',
  direct: 'O alvo faz um teste de resistência contra a Conjuração.',
}

/** Efeito já usado em outro encaixe só volta se puder repetir (p. 47). */
const cabem = (t: Tecnica, i: number) => EFEITOS.filter(p =>
  !t.efeitos.some((id, j) => j !== i && id === p.id) || effects.find(e => e.id === p.id)!.replication !== 'Não se Aplica')

export function calcular(t: Tecnica) {
  const tecnica = {
    id: 'exemplo', name: t.nome, description: t.descricao, form: t.forma, time: t.tempo, range: t.alcance,
    effects: t.efeitos.filter(Boolean), resolution: t.resolucao, complex: t.complexa, subtotal: t.subtotal, damage: t.dano,
  } as unknown as Manifestation
  const r = castCost({ abilities: [], cards: [] } as unknown as Sheet, tecnica)
  const falta = !t.forma ? 'Falta a forma.' : !t.efeitos[0] ? 'Falta o efeito principal.' : null
  const custo = falta ? null : r.total
  const conta = [{ rotulo: 'Tempo', valor: sinalizar(r.time) }, { rotulo: 'Alcance', valor: sinalizar(r.range) }]
  if (custo !== null && t.subtotal! + r.time + r.range < 1) conta.push({ rotulo: 'Mínimo', valor: '1 PE' })
  return {
    custo, dt: falta ? null : r.dt, conta, erros: falta ? [falta] : r.errors, nota: NOTAS[t.resolucao],
    formas: FORMAS, efeitos: t.efeitos.map((_, i) => cabem(t, i)), tempos: TEMPOS, alcances: ALCANCES, resolucoes: RESOLUCOES,
  }
}

export const ABSORVER: Tecnica = {
  nome: 'Absorver', descricao: 'Puxa para si o que atinge um aliado próximo.', forma: 'fortificacao-revestimento', efeitos: ['protecao', 'acumulo', null],
  tempo: 'padrao', alcance: 'pessoal', resolucao: 'passive', dano: '', complexa: false, subtotal: 2,
}
export const BOCEJO: Tecnica = {
  ...ABSORVER, nome: 'Bocejo', descricao: 'Uma onda de desinteresse passa pela sala.', forma: 'emanacao', efeitos: ['condicao', null, null],
  tempo: 'completa', alcance: 'medio', resolucao: 'trajectory', subtotal: 1,
}
export const DOZE: Tecnica = {
  ...ABSORVER, nome: 'Muralha do corredor', forma: 'conjuracao', efeitos: ['construcao', 'protecao', 'protecao'],
  tempo: 'livre', alcance: 'extremo', subtotal: 7,
}
export const LONGO: Tecnica = {
  ...ABSORVER, nome: 'Desmaterialização progressiva do corredor inteiro', forma: 'transformacao', efeitos: ['transferencia', 'interrupcao', 'recuperacao'],
  descricao: 'O corredor perde a consistência aos poucos, do chão para o teto, e tudo o que se apoiava nele passa a afundar devagar. Quem continua dentro precisa decidir se volta, se segura em alguma coisa ou se aceita o que vem depois. '.repeat(3).trim(),
  tempo: 'duas-rodadas', alcance: 'longo', resolucao: 'direct', dano: '3d8 + 2d6 por rodada mantida', complexa: true, subtotal: 9,
}
