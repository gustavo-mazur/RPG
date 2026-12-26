import { ApiError, message } from '../../app/client'
import type { RolagemDoMestre, RolagemEmConjunto, RolagemEnviada, RolagemRecebida, Soltura } from '../../rede/rolagens'
import type { Preparado } from '../rolagem/chamado'
import type { PedidoDeRolagem } from '../rolagem/pedido'
import { fezSuspense, INICIO, mesmoPreparo, mudou, pararam, passou, proximo, respondeu, rolou, rolouOMestre, soltou, type Estado } from './estado'

type Deps = {
  ficha: string
  /** Um relógio que não anda para trás quando a pessoa acerta o do aparelho. */
  agora: () => number
  enviar: (joint: string, rolagem: RolagemEnviada) => Promise<unknown>
  desistir: () => Promise<unknown>
  /** A pessoa não digita nem tem outra janela aberta. */
  podeAbrir: () => boolean
  /** As solturas que ela já viu e fechou, mesmo antes de recarregar a página. */
  vista: (id: string) => boolean
  lembrar: (id: string) => void
}
const semResposta = (e: unknown) => e instanceof ApiError && (e.status === 0 || e.status >= 500)

/** Tudo o que chega da campanha com a ficha aberta, em qualquer aba: os dados da caixa da Jogar e a rolagem em conjunto. */
export function criarCentral({ ficha, agora, enviar, desistir, podeAbrir, vista, lembrar }: Deps) {
  let e: Estado = INICIO
  const ouvintes = new Set<() => void>()
  const por = (novo: Estado) => { if (novo !== e) { e = novo; ouvintes.forEach(o => o()) } }

  return {
    estado: () => e,
    assinar(o: () => void) { ouvintes.add(o); return () => { ouvintes.delete(o) } },
    ouvinte: {
      aoRolar: (r: RolagemRecebida) => por(rolou(e, ficha, r, agora())),
      aoMestre: (r: RolagemDoMestre) => por(rolouOMestre(e, r, agora())),
      aoSuspense: (age: number) => por(fezSuspense(e, age, agora())),
      aoConjunto: (c: RolagemEmConjunto | null) => por(mudou(e, ficha, c, podeAbrir(), agora())),
      aoSoltar(s: Soltura) {
        const { estado, cair } = soltou(e, ficha, s, vista(s.id), agora())
        por(estado)
        cair?.aoCair()
      },
      // Quem volta a ouvir recebe a situação de agora: não há mais evento atrasado.
      aoAbrir: () => por({ ...e, confirmado: null }),
    },
    parar: (id: string, vez: string | number) => por(pararam(e, 'queda', id, vez)),
    pararNaJogar: (id: string, vez: string | number) => por(pararam(e, 'jogar', id, vez)),
    proximo: () => proximo(e),
    passar: () => por(passou(e, agora())),

    abrirJanela: () => por({ ...e, janela: !!e.conjunto && !e.pronto }),
    fecharJanela: () => por({ ...e, janela: false }),
    abrirCaixa: () => por({ ...e, espera: e.pronto }),
    /** Fechar não desfaz o "Pronto". */
    fecharCaixa() {
      if (e.queda) lembrar(e.queda.id)
      por({ ...e, queda: null, espera: false })
    },
    fecharAviso: () => por({ ...e, aviso: null }),

    /** `marca` muda quando a pessoa mexe no teste. */
    async aprontar(novo: Preparado, marca: unknown) {
      const joint = e.conjunto?.id
      if (!joint || e.ocupado || e.pronto) return
      // Sem resposta, a API pode já ter a primeira: jogar outra seria escolher entre as duas.
      const ultimo = e.enviados.at(-1), vai = ultimo && e.incerto?.marca === marca && mesmoPreparo(ultimo, novo) ? ultimo : novo
      por({ ...e, ocupado: true, falha: '', enviados: [...e.enviados.filter(p => p !== vai), vai] })
      try {
        await enviar(joint, vai.rolagem)
        if (e.conjunto?.id === joint) por(respondeu(e, ficha, true))
      } catch (erro) {
        if (e.conjunto?.id !== joint) return
        // A conexão já contou que ele chegou.
        if (e.pronto) por({ ...e, ocupado: false })
        else if (semResposta(erro)) por({ ...e, ocupado: false, incerto: { marca }, falha: 'O envio não teve resposta. Toque em “Pronto” de novo: a rolagem é a mesma.' })
        else por({ ...e, ocupado: false, incerto: null, falha: message(erro), enviados: e.enviados.filter(p => p !== vai) })
      }
    },
    /** Devolve o painel a reabrir. Nulo quando não deu certo ou quando falta escolher o teste. */
    async voltar(): Promise<PedidoDeRolagem | null> {
      const c = e.conjunto
      if (!c || e.ocupado || !e.pronto) return null
      por({ ...e, ocupado: true, falha: '' })
      const erro = await desistir().then(() => null, x => x as unknown)
      if (e.conjunto?.id !== c.id) return null
      if (erro && e.pronto) {
        por({ ...e, ocupado: false, falha: semResposta(erro) ? 'O pedido não teve resposta. Você continua pronto: tente de novo.' : message(erro) })
        return null
      }
      const pedido = e.enviados.at(-1)?.pedido ?? (c.skill ? { tipo: 'pericia' as const, id: c.skill } : null)
      por({ ...respondeu(e, ficha, false), janela: !pedido })
      return pedido
    },
  }
}
export type Central = ReturnType<typeof criarCentral>
