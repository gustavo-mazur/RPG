'use client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { DiceColor } from '@rpg/schemas'
import { createContext, useContext, useEffect, useMemo, useRef } from 'react'
import { CaixaDeMarcar, ContextoDoConjunto, GrupoDaRolagem } from '@rpg/ui/src/dossie'
import { useFichaAberta } from '../../app/_rotas/ficha'
import { abrirDados, enviarRolagem, pintarDados, type DadosDaCampanha } from '../../rede/rolagens'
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
  dados: readonly { faces: number; valor: number; mantido: boolean }[]
  total: number | null
  rolando: boolean
  /** O dado rerrolado, ou nulo na jogada inteira. */
  so: number | null
}
// Cada queda tem um nome só dela, mesmo depois de recarregar a página.
let quantas = 0
const PAGINA = Math.random().toString(36).slice(2, 10)

/**
 * Mostra a jogada a quem está na campanha, no instante em que os dados saem da mão. Trocar o dado que conta, depois,
 * muda o total deles também. Sem rede, só os outros deixam de ver: a rolagem da pessoa segue normal.
 */
export function useMostrar({ chave, titulo, dados, total, rolando, so }: Jogada) {
  const { id: ficha, estado } = useFichaAberta(), campanha = useCampanhaDaFicha().id
  const conjunto = useContext(ContextoDoConjunto)?.conjunto ?? 'circuito'
  const oculta = !!estado.espera[doSegredo(chave)]
  const queda = useRef({ rolando: false, id: '', so: null as number | null, enviada: '' })
  const mesa = JSON.stringify([dados.map(d => ({ faces: d.faces, value: d.valor, kept: d.mantido })), total])
  useEffect(() => {
    const q = queda.current
    if (rolando && !q.rolando) { q.id = PAGINA + ':' + ++quantas; q.so = so }
    q.rolando = rolando
    const [dice, soma] = JSON.parse(mesa) as [{ faces: number; value: number; kept: boolean }[], number | null]
    if (!q.id || !campanha || !dice.length || q.enviada === q.id + mesa) return
    q.enviada = q.id + mesa
    void enviarRolagem(ficha, { id: q.id, test: titulo.slice(0, 120), set: conjunto, dice, total: soma, only: q.so, hidden: oculta }).catch(() => {})
  }, [rolando, so, mesa, campanha, ficha, titulo, conjunto, oculta])
}

/** Quem vê a rolagem. Só existe em campanha. `jogada`: há dados na mesa, então a escolha anterior continua valendo. */
export function QuemVe({ chave, jogada }: { chave: string; jogada: boolean }) {
  const { sessao, estado } = useFichaAberta(), { id } = useCampanhaDaFicha()
  const nome = doSegredo(chave), oculta = !!estado.espera[nome]
  // Cada teste novo começa à vista de todos: ninguém esconde sem querer por ter escondido antes.
  const comecou = useRef(jogada)
  useEffect(() => { if (!comecou.current) sessao.esperar(nome, () => undefined) }, [sessao, nome])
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
