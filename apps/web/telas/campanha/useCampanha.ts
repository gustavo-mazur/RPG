'use client'
import { useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, message } from '../../app/client'
import { useConta } from '../../app/_rotas/conta'
import { abrirCampanha, type CampanhaDaLista } from '../../rede/campanhas'
import { useAcao, type PropsAviso } from '../moldura'

/** O mesmo intervalo do site antigo: o túnel gratuito limita os acessos do mês. */
const INTERVALO = 30_000
const fora = (erro: unknown) => erro instanceof ApiError && erro.status === 404

/**
 * A campanha, como a API a entrega para esta conta, e uma ação por vez. Só o painel do mestre se atualiza sozinho,
 * com a aba visível e ao voltar para ela; o jogador vê imagem e nomes, que quase não mudam.
 */
export function useCampanha(id: string) {
  const conta = useConta()
  const consultas = useQueryClient()
  const campanha = useQuery({
    queryKey: ['campanha', conta.id, id], queryFn: () => abrirCampanha(id),
    refetchInterval: q => q.state.data?.role === 'master' && !fora(q.state.error) && INTERVALO,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: q => q.state.data?.role === 'master' && !fora(q.state.error),
  })
  const { erro, ocupado, fazer, limpar } = useAcao()
  const { refetch } = campanha

  const recarregar = useCallback(async () => {
    await Promise.all([refetch(), consultas.invalidateQueries({ queryKey: ['personagens', conta.id] })])
  }, [refetch, consultas, conta.id])
  /** Faz e confere no servidor. A falha também confere: a campanha pode ter mudado do outro lado. */
  const mudar = useCallback((frase: string, tarefa: () => Promise<unknown>) => void fazer(frase, async () => {
    try { await tarefa() } finally { await recarregar() }
  }), [fazer, recarregar])
  /** Sair ou excluir: a pasta não reaparece na lista enquanto ela se atualiza. */
  const deixar = useCallback((frase: string, tarefa: () => Promise<unknown>) => void fazer(frase, async () => {
    try { await tarefa() } catch (falha) { await recarregar(); throw falha }
    consultas.setQueryData<CampanhaDaLista[]>(['campanhas', conta.id], antes => antes?.filter(c => c.id !== id))
    return { tela: 'campanhas' }
  }), [fazer, recarregar, consultas, conta.id, id])

  /** Excluída, ou a conta não participa: a API responde o mesmo, e nada guardado continua à vista. */
  const sumiu = fora(campanha.error)
  const aviso: PropsAviso | null = sumiu ? null
    : erro ? { texto: erro, aoFechar: limpar }
    : campanha.data && campanha.error ? { texto: 'A campanha pode estar desatualizada. ' + message(campanha.error), aoTentar: () => { void refetch() } }
    : null
  return { campanha, sumiu, aviso, ocupado, mudar, deixar, recarregar }
}
export type Mudar = ReturnType<typeof useCampanha>['mudar']
