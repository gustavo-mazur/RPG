'use client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { DiceColor } from '@rpg/schemas'
import { createContext, useContext, useEffect, useMemo, useRef } from 'react'
import { CaixaDeMarcar, ContextoDoConjunto, GrupoDaRolagem } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { abrirDados, enviarRolagem, idDaRolagem, pintarDados, type DadosDaCampanha, type RolagemEnviada } from '../../rede/rolagens'
import { lerMesa, mesaDe, seguirQueda, SEM_QUEDA, type Andamento, type DadoNaMesa, type QuedaConjunta } from './andamento'
import { useChamado, type Chamado } from './chamado'
import type { PedidoDeRolagem } from './pedido'
import { useConjunto } from './useConjunto'

type Campanha = {
  /** Nulo fora de campanha, na leitura e enquanto não se sabe. */
  id: string | null
  cor: DiceColor | null
  /** As cores dos outros participantes. */
  usadas: readonly DiceColor[]
  pintar: (cor: DiceColor) => void
}
export const ContextoDaCampanha = createContext<Campanha>({ id: null, cor: null, usadas: [], pintar() {} })
export const useCampanhaDaFicha = () => useContext(ContextoDaCampanha)

/** A cor vale na campanha, guardada no servidor. Fora dela, no aparelho. */
export function useDadosDaCampanha(): Campanha {
  const { id, lida } = useFichaAberta(), consultas = useQueryClient(), local = useConjunto()
  const chave = useMemo(() => ['dados', id], [id])
  const { data } = useQuery({ queryKey: chave, queryFn: () => abrirDados(id), enabled: !lida, staleTime: 30_000, refetchOnWindowFocus: true })
  return useMemo(() => {
    const campanha = data?.campaignId ?? null
    return {
      id: campanha, cor: campanha ? data!.color : local.cor, usadas: data?.taken ?? [],
      pintar(cor) {
        if (!campanha) return local.aoPintar(cor)
        consultas.setQueryData<DadosDaCampanha>(chave, d => d && { ...d, color: cor })
        // Se outra pessoa pegou a cor antes, a consulta volta à anterior e risca a que foi tomada.
        pintarDados(id, cor).then(novo => consultas.setQueryData(chave, novo), () => void consultas.invalidateQueries({ queryKey: chave }))
      },
    }
  }, [data, local, consultas, chave, id])
}

/** Uma rolagem em segredo só o mestre vê. A marca fica com o teste até os dados saírem da mesa, e vale para o dano dele. */
const doSegredo = (chave: string) => 'segredo:' + chave

type Jogada = {
  /** O teste, na sessão da ficha. */
  chave: string
  titulo: string
  dados: readonly DadoNaMesa[]
  total: number | null
  rolando: boolean
  /** O dado rerrolado, ou nulo na jogada inteira. */
  so: number | null
  /** Os dados na mesa caíram em conjunto, e os outros já os viram. */
  conjunta?: QuedaConjunta
}
const paraEnviar = (id: string, titulo: string, set: RolagemEnviada['set'], mesa: string, only: number | null, hidden: boolean): RolagemEnviada => {
  const [dice, total] = lerMesa(mesa)
  return { id, test: titulo.slice(0, 120), set, dice, total, only, hidden }
}

/**
 * Mostra a jogada a quem está na campanha, no instante em que os dados saem da mão. Trocar o dado que conta, depois,
 * muda o total deles também. Sem rede, só os outros deixam de ver: a rolagem da pessoa segue normal.
 */
export function useMostrar({ chave, titulo, dados, total, rolando, so, conjunta }: Jogada) {
  const { id: ficha, sessao, estado } = useFichaAberta(), campanha = useCampanhaDaFicha().id
  const conjunto = useContext(ContextoDoConjunto)?.conjunto ?? 'circuito'
  const oculta = !!estado.espera[doSegredo(chave)]
  const queda = useRef(SEM_QUEDA)
  const mesa = mesaDe(dados, total), vazia = !dados.length
  useEffect(() => {
    const q = queda.current = seguirQueda(queda.current, { rolando, so, conjunta }, idDaRolagem)
    if (!q.id || !campanha || vazia || q.enviada === q.id + mesa) return
    q.enviada = q.id + mesa
    const emConjunto = q.id === conjunta?.id
    void enviarRolagem(ficha, paraEnviar(q.id, titulo, conjunto, mesa, q.so, oculta && !emConjunto)).catch(() => {})
    // Sem isto, reabrir o painel mandaria a troca de novo, e os dados cairiam outra vez para os outros.
    if (emConjunto) sessao.esperar(chave, a => (a as Andamento | undefined)?.conjunta?.id === q.id ? { ...a as Andamento, conjunta: { id: q.id, mesa } } : a)
  }, [rolando, so, mesa, vazia, conjunta, campanha, ficha, titulo, conjunto, oculta, sessao, chave])
}

const mesmoPedido = (a: PedidoDeRolagem, b: PedidoDeRolagem) => a.tipo === b.tipo && ('id' in a ? a.id : '') === ('id' in b ? b.id : '')
export type NoConjunto = Pick<Chamado, 'pronto' | 'ocupado' | 'falha' | 'voltar'> & {
  /** Nada responde: a pessoa está pronta, ou o envio está no ar. */
  parado: boolean
  /** Manda os dados sorteados sem mostrar a ninguém. `cair` os põe na mesa, uma vez só. */
  aprontar: (jogada: Pick<Jogada, 'chave' | 'titulo' | 'dados' | 'total'>, cair: (queda: QuedaConjunta) => void) => void
}
/** O chamado, só para o painel do teste que ele abriu. Nos outros, nulo: eles rolam como sempre. */
export function useNoConjunto(pedido: PedidoDeRolagem): NoConjunto | null {
  const { sessao } = useFichaAberta(), chamado = useChamado()
  const set = useContext(ContextoDoConjunto)?.conjunto ?? 'circuito'
  if (!chamado.conjunto || !chamado.pedido || !mesmoPedido(chamado.pedido, pedido)) return null
  const { pronto, ocupado, falha, voltar } = chamado
  return {
    pronto, ocupado, falha, voltar, parado: pronto || ocupado,
    aprontar({ chave, titulo, dados, total }, cair) {
      const queda = { id: idDaRolagem(), mesa: mesaDe(dados, total) }
      let caiu = false
      chamado.aprontar({
        chave, pedido, rolagem: paraEnviar(queda.id, titulo, set, queda.mesa, null, false),
        aoCair() {
          if (caiu) return
          caiu = true
          // Todos viram estes dados: as trocas e o dano deles também são à vista.
          sessao.esperar(doSegredo(chave), () => undefined)
          cair(queda)
        },
      })
    },
  }
}

/** Quem vê a rolagem. Só existe em campanha. `jogada`: há dados na mesa, então a escolha anterior continua valendo. */
export function QuemVe({ chave, jogada, conjunta }: { chave: string; jogada: boolean; /** É o teste do chamado. */ conjunta?: boolean }) {
  const { sessao, estado } = useFichaAberta(), { id } = useCampanhaDaFicha()
  const nome = doSegredo(chave), oculta = !!estado.espera[nome]
  // Cada teste novo começa à vista de todos: ninguém esconde sem querer por ter escondido antes.
  const comecou = useRef(jogada)
  useEffect(() => { if (!comecou.current) sessao.esperar(nome, () => undefined) }, [sessao, nome])
  if (conjunta) return <GrupoDaRolagem titulo="Quem vê" nota="Rolagem em conjunto: todos veem." />
  if (!id) return null
  return <GrupoDaRolagem titulo="Quem vê" nota={oculta ? 'Só você e o mestre.' : 'Todos da campanha.'}>
    <CaixaDeMarcar compacto rotulo="Rolar em segredo" checked={oculta} onChange={e => { const sim = e.target.checked; sessao.esperar(nome, () => sim || undefined) }} />
  </GrupoDaRolagem>
}
/** No dano, a escolha já foi feita no ataque. */
export function AindaEmSegredo({ chave }: { chave: string }) {
  const { estado } = useFichaAberta(), { id } = useCampanhaDaFicha()
  return id && estado.espera[doSegredo(chave)] ? <GrupoDaRolagem titulo="Quem vê" nota="Em segredo: só você e o mestre." /> : null
}
