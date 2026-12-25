import { applySection, calculate, remaining, type SavedSection } from '@rpg/rules'
import type { Sheet } from '@rpg/schemas'
import type { Mudanca } from './sessao'

export type Campo = keyof Sheet
/** O que acontece com cada versão da ficha quando a pessoa fica com a deste aparelho. */
export type Comparacao = {
  servidor: Sheet
  minha: Sheet
  /** A ficha que será gravada. */
  resultado: Sheet
  /** Campos do servidor que darão lugar aos deste aparelho. */
  trocados: Campo[]
  /** Campos diferentes neste aparelho que não podem ser levados: ficam como estão no servidor. */
  ficam: Campo[]
}
type Envio = Pick<Mudanca, 'path' | 'sheet' | 'action' | 'section'>

/** O nome da ação no histórico. É por ela que Desfazer traz de volta a versão do servidor. */
export const ACAO_DE_MANTER = 'Mantida a versão deste aparelho'

/** Texto igual para valores iguais, qualquer que seja a ordem dos campos. */
const texto = (valor: unknown) => JSON.stringify(valor, (_, v: unknown) =>
  v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v)
const diferentes = (a: Sheet, b: Sheet) =>
  ([...new Set([...Object.keys(a), ...Object.keys(b)])] as Campo[]).filter(campo => texto(a[campo]) !== texto(b[campo]))

// Escolhas da criação: com a ficha em jogo, o servidor só as aceita na edição de um painel.
const ESCOLHAS = ['level', 'attributes', 'aspects', 'peAttribute', 'overloadAttribute', 'chosenAspects', 'skills', 'abilities'] as const satisfies readonly Campo[]

/**
 * Prepara o envio da versão deste aparelho sobre a do servidor.
 * Em jogo, ela vai como ação: a versão trocada fica no histórico e Desfazer a devolve. Saldos, condições e o resto
 * vão inteiros; a rodada só anda por ação própria, e as escolhas da criação só vão se havia uma edição delas na fila.
 */
export function conciliar(servidor: Sheet, minha: Sheet, emJogo: boolean, fila: readonly Mudanca[]): Comparacao & { envios: Envio[] } {
  const pronta = (resultado: Sheet, envios: Envio[]) => ({
    servidor, minha, resultado, envios, trocados: diferentes(servidor, resultado), ficam: diferentes(minha, resultado),
  })
  const ultima = fila.at(-1)
  if (!emJogo) {
    const envios: Envio[] = diferentes(servidor, minha).length ? [{ path: '', sheet: minha }] : []
    // Concluir ou cancelar a reabertura ainda era o que a pessoa queria.
    if (ultima && ['/complete', '/reopen/cancel'].includes(ultima.path)) envios.push({ path: ultima.path })
    return pronta(minha, envios)
  }

  const daqui: Sheet = { ...minha, ...Object.fromEntries(ESCOLHAS.map(campo => [campo, servidor[campo]])), round: servidor.round }
  const secao: SavedSection | undefined = fila.findLast(m => m.section)?.section
  const { maxPv, maxPe } = calculate(daqui), daMinha = calculate(minha)
  // Os saldos da edição na fila já contam os máximos novos: voltam aos de antes, para ela não os recalcular duas vezes.
  if (secao && maxPv !== daMinha.maxPv) daqui.pv = remaining(maxPv, daMinha.maxPv, minha.pv)
  if (secao && maxPe !== daMinha.maxPe) daqui.pe = remaining(maxPe, daMinha.maxPe, minha.pe)
  // O servidor recusa saldo acima do máximo.
  daqui.pv = Math.min(daqui.pv, Math.max(servidor.pv, maxPv))
  daqui.pe = Math.min(daqui.pe, Math.max(servidor.pe, maxPe))
  const envios: Envio[] = diferentes(servidor, daqui).length ? [{ path: '/actions', sheet: daqui, action: ACAO_DE_MANTER }] : []

  const editada = secao && applySection(daqui, secao, minha)
  if (!editada || !diferentes(daqui, editada).length) return pronta(daqui, envios)
  return pronta(editada, [...envios, { path: '/actions', sheet: editada, action: ACAO_DE_MANTER, section: secao }])
}
