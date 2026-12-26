import type { LinhaDoDia } from '@rpg/ui/src/dossie'
import type { RolagemDoDia } from '../../rede/rolagens'

/** Quanto a API guarda. É tempo, e não data: a sessão que passa da meia-noite não perde a lista. */
export const DOZE_HORAS = 12 * 3_600_000
/** `feitaEm` é a hora da jogada, e `vistaEm`, a do último evento sobre ela (zero se só a lista a trouxe), as duas no relógio do aparelho. */
export type Linha = RolagemDoDia & { feitaEm: number; vistaEm: number }

const emOrdem = (l: Linha[]) => l.sort((a, b) => b.feitaEm - a.feitaEm)
// A revelada volta com idade zero: a hora mais antiga que se conhece é a verdadeira.
const horaCerta = (item: RolagemDoDia, agora: number, antes?: Linha) => Math.min(agora - item.roll.age, antes?.feitaEm ?? Infinity)
/** Não dá para esconder de novo: o que chega ainda secreto é notícia velha. */
const atrasada = (antes: Linha, item: RolagemDoDia) => antes.kind === 'master' && item.kind === 'master' && antes.roll.revealed && !item.roll.revealed

/** Um evento, ou a resposta do envio: tanto faz qual chega primeiro. O mesmo `id` muda a linha no lugar. */
export function recebeu(linhas: readonly Linha[], item: RolagemDoDia, agora: number): readonly Linha[] {
  const antes = linhas.find(l => l.roll.id === item.roll.id)
  if (antes && atrasada(antes, item)) return linhas
  return emOrdem([...linhas.filter(l => l !== antes), { ...item, feitaEm: horaCerta(item, agora, antes), vistaEm: agora }])
}
/** A lista da API vale como está, menos no que um evento contou depois de ela ser pedida. */
export function juntar(linhas: readonly Linha[], daApi: readonly RolagemDoDia[], pedidaEm: number, agora: number): readonly Linha[] {
  const conhecidas = new Map(linhas.map(l => [l.roll.id, l])), recente = (l: Linha) => l.vistaEm >= pedidaEm
  const vindas = daApi.map(item => {
    const antes = conhecidas.get(item.roll.id)
    const fica = antes && (recente(antes) || atrasada(antes, item)) ? antes : item
    return { ...fica, feitaEm: horaCerta(item, agora, antes), vistaEm: antes?.vistaEm ?? 0 }
  })
  const veio = new Set(daApi.map(i => i.roll.id))
  return emOrdem([...vindas, ...linhas.filter(l => recente(l) && !veio.has(l.roll.id))])
}
/** A mesma lista quando nada venceu, para não redesenhar. */
export function semVelhas(linhas: readonly Linha[], agora: number): readonly Linha[] {
  const ficam = linhas.filter(l => agora - l.feitaEm < DOZE_HORAS)
  return ficam.length === linhas.length ? linhas : ficam
}
/** A linha espera os dados pararem na bandeja, para não contar o resultado antes deles. */
export const aVista = (linhas: readonly Linha[], caixa: readonly { parou: boolean; rolagem: { id: string } }[]) =>
  linhas.filter(l => !caixa.some(a => !a.parou && a.rolagem.id === l.roll.id))

const relogio = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
type Dados = readonly { faces: number; value: number; kept: boolean }[]
const grupo = (dados: Dados, total: number | null) => ({ dados: dados.map(d => ({ faces: d.faces, valor: d.value, mantido: d.kept })), total })
export function linhaDoDia(l: Linha): LinhaDoDia {
  const { roll: r } = l, comum = { id: r.id, teste: r.test, hora: relogio.format(l.feitaEm), cor: r.color, conjunto: r.set, oculta: r.hidden }
  return l.kind === 'master'
    ? { ...comum, nome: 'Mestre', revelada: l.roll.revealed, podeRevelar: r.hidden, grupos: l.roll.groups.map(g => grupo(g.dice, g.total)) }
    : { ...comum, nome: l.roll.name, podeRevelar: false, grupos: [grupo(l.roll.dice, l.roll.total)] }
}
