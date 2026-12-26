import type { RolagemDoMestre, RolagemEmConjunto, RolagemEnviada, RolagemRecebida, Soltura } from '../../rede/rolagens'
import { chegou, chegouDoMestre, NA_CAIXA, noPrazo, PACIENCIA, parou, proximoPrazo, suspenseAte, type NaCaixa } from '../jogar/amigos'
import type { Preparado } from '../rolagem/chamado'
import type { PedidoDeRolagem } from '../rolagem/pedido'

export const SEM_VOCE = 'O mestre soltou os dados sem você.', ACABOU = 'A rolagem em conjunto acabou.'
/** Quanto fica o aviso de que o chamado acabou. */
export const NO_AVISO = 10_000

export type Estado = {
  /** Os dados na caixa da Jogar e até quando fica o suspense do mestre. */
  jogar: readonly NaCaixa[]
  suspense: number
  /** Só o chamado que inclui esta ficha. */
  conjunto: RolagemEmConjunto | null
  pronto: boolean
  /** O que a API já respondeu a este aparelho e a conexão ainda não contou. Até lá, um evento atrasado não vale. */
  confirmado: boolean | null
  /** O que já foi mandado neste chamado. A rolagem que cair diz qual deles volta ao painel. */
  enviados: readonly Preparado[]
  /** O último envio ficou sem resposta. Guarda como o teste estava, para saber se nada mudou. */
  incerto: { marca: unknown } | null
  ocupado: boolean
  falha: string
  janela: boolean
  /** A caixa ampliada, à espera dos outros. */
  espera: boolean
  queda: Queda | null
  /** Os chamados que já soltaram, para um reenvio não cair de novo. */
  soltas: readonly string[]
  aviso: { texto: string; ate: number } | null
}
export type Queda = { id: string; pessoas: readonly NaCaixa[]; /** Nulo quando o preparo se perdeu ao recarregar. */ pedido: PedidoDeRolagem | null }

const SEM_CONJUNTO = { conjunto: null, pronto: false, confirmado: null, incerto: null, ocupado: false, falha: '', janela: false, espera: false } satisfies Partial<Estado>
export const INICIO: Estado = { ...SEM_CONJUNTO, jogar: [], suspense: 0, enviados: [], queda: null, soltas: [], aviso: null }

const eu = (c: RolagemEmConjunto | null, ficha: string) => c?.characters.find(x => x.characterId === ficha)
export const prontoNaApi = (e: Estado, ficha: string) => !!eu(e.conjunto, ficha)?.ready

/** O chamado mudou. `podeAbrir`: a pessoa não digita nem tem outra janela aberta. */
export function mudou(e: Estado, ficha: string, c: RolagemEmConjunto | null, podeAbrir: boolean, agora: number): Estado {
  const pessoa = eu(c, ficha)
  // O nulo não diz por quê: o mestre cancelou, o prazo venceu ou a API reiniciou.
  if (!c || !pessoa) return e.conjunto ? { ...e, ...SEM_CONJUNTO, aviso: { texto: ACABOU, ate: agora + NO_AVISO } } : e
  if (c.id !== e.conjunto?.id) {
    return { ...e, ...SEM_CONJUNTO, conjunto: c, pronto: pessoa.ready, enviados: [], janela: podeAbrir && !pessoa.ready, espera: podeAbrir && pessoa.ready, aviso: null }
  }
  const atrasado = e.confirmado !== null && e.confirmado !== pessoa.ready, pronto = atrasado ? e.pronto : pessoa.ready
  return { ...e, conjunto: c, confirmado: atrasado ? e.confirmado : null, ...pronto !== e.pronto && ficou(pronto) }
}
const ficou = (pronto: boolean) => ({ pronto, espera: pronto, falha: '', ...pronto && { janela: false, incerto: null } })

export const respondeu = (e: Estado, ficha: string, pronto: boolean): Estado =>
  ({ ...e, ...ficou(pronto), incerto: null, ocupado: false, confirmado: prontoNaApi(e, ficha) === pronto ? null : pronto })

/** Todos caem de uma vez, do mesmo instante. `cair` é o preparo desta ficha que caiu, se ele ainda está na memória. */
export function soltou(e: Estado, ficha: string, s: Soltura, vista: boolean, agora: number): { estado: Estado; cair: Preparado | null } {
  if (e.soltas.includes(s.id)) return { estado: e, cair: null }
  const chamada = e.conjunto?.id === s.id, minha = s.rolls.find(r => r.characterId === ficha)
  const base: Estado = { ...e, ...chamada && SEM_CONJUNTO, soltas: [...e.soltas, s.id].slice(-9) }
  const cair = (lista: readonly NaCaixa[]) => s.rolls.reduce((l, r) => chegou(l, { ...r, age: s.age }, agora), lista)
  if (!minha) return {
    cair: null,
    estado: { ...base, jogar: s.age < NA_CAIXA ? cair(e.jogar) : e.jogar, aviso: chamada ? { texto: SEM_VOCE, ate: agora + NO_AVISO } : e.aviso },
  }
  if (vista) return { estado: base, cair: null }
  // A API põe a ficha na frente do id que o aparelho criou.
  const preparado = e.enviados.find(p => minha.id.endsWith(':' + p.rolagem.id)) ?? null
  return { cair: preparado, estado: { ...base, enviados: [], aviso: null, queda: { id: s.id, pessoas: cair([]), pedido: preparado?.pedido ?? null } } }
}

/** Uma rolagem comum. Com a caixa em conjunto aberta, a de quem está nela muda lá. */
export function rolou(e: Estado, ficha: string, r: RolagemRecebida, agora: number): Estado {
  const atual = e.queda?.pessoas.find(a => a.rolagem.characterId === r.characterId)
  if (atual) {
    if (r.id !== atual.rolagem.id && agora - r.age < atual.desde) return e
    return { ...e, queda: { ...e.queda!, pessoas: chegou(e.queda!.pessoas, r, agora) } }
  }
  // Os próprios dados já caíram no painel.
  return r.characterId === ficha ? e : { ...e, jogar: chegou(e.jogar, r, agora) }
}
export const rolouOMestre = (e: Estado, r: RolagemDoMestre, agora: number): Estado => ({ ...e, jogar: chegouDoMestre(e.jogar, r, agora) })
export const fezSuspense = (e: Estado, age: number, agora: number): Estado => ({ ...e, suspense: suspenseAte(e.suspense, age, agora) })

export function pararam(e: Estado, onde: 'jogar' | 'queda', id: string, vez: string | number): Estado {
  const antes = onde === 'jogar' ? e.jogar : e.queda?.pessoas ?? [], depois = parou(antes, id, vez)
  return depois === antes ? e : onde === 'jogar' ? { ...e, jogar: depois } : { ...e, queda: { ...e.queda!, pessoas: depois } }
}

const demorou = (a: NaCaixa, agora: number) => !a.parou && agora - a.desde >= PACIENCIA
/** O que o tempo muda: sai quem passou do prazo e aparece o total de quem demorou a parar. Os dados em conjunto ficam até a pessoa fechar. */
export const passou = (e: Estado, agora: number): Estado => ({
  ...e, jogar: noPrazo(e.jogar, agora), suspense: e.suspense > agora ? e.suspense : 0, aviso: e.aviso && e.aviso.ate > agora ? e.aviso : null,
  queda: e.queda?.pessoas.some(a => demorou(a, agora)) ? { ...e.queda, pessoas: e.queda.pessoas.map(a => demorou(a, agora) ? { ...a, fase: 'todos', parou: true } : a) } : e.queda,
})
/** Quando `passou` tem algo a fazer. Infinito se nada espera. */
export const proximo = (e: Estado) => Math.min(
  proximoPrazo(e.jogar), e.suspense || Infinity, e.aviso?.ate ?? Infinity, ...(e.queda?.pessoas ?? []).filter(a => !a.parou).map(a => a.desde + PACIENCIA),
)

const conta = ({ test, set, dice, total }: RolagemEnviada) =>
  JSON.stringify([test, set, dice.map(d => d.faces), total === null ? null : dice.reduce((soma, d) => soma - (d.kept ? d.value : 0), total)])
/** O mesmo teste, com os mesmos dados e o mesmo ajuste. Só o que saiu neles pode ser outro. */
export const mesmoPreparo = (a: Preparado, b: Preparado) => a.chave === b.chave && conta(a.rolagem) === conta(b.rolagem)
