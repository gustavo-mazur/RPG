'use client'
import { useEffect, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useConta } from '../../app/_rotas/conta'
import { abrirCampanha, lerFichaDoJogador } from '../../rede/campanhas'
import { avisoDeAtraso, EM_DIA, semAcesso } from '../leitura/consulta'

/** A ficha de um jogador, lida pelo mestre, e quem mais está na campanha. O acesso acaba quando ela sai da campanha. */
export function useFichaDoJogador(campanha: string, ficha: string) {
  const conta = useConta()
  const consultas = useQueryClient()
  const lida = useQuery({ queryKey: ['ficha-do-jogador', conta.id, campanha, ficha], queryFn: () => lerFichaDoJogador(campanha, ficha), ...EM_DIA })
  // A mesma lista do painel, que não se atualiza sozinha enquanto a ficha está aberta.
  const grupo = useQuery({ queryKey: ['campanha', conta.id, campanha], queryFn: () => abrirCampanha(campanha), staleTime: 60_000 })
  const { error, refetch } = lida, saiu = semAcesso(error), personagem = saiu ? undefined : lida.data
  useEffect(() => { if (saiu) void consultas.invalidateQueries({ queryKey: ['campanha', conta.id, campanha] }) }, [saiu, consultas, conta.id, campanha])
  return {
    consulta: lida, saiu,
    lida: useMemo(() => personagem && { personagem }, [personagem]),
    aviso: useMemo(() => avisoDeAtraso(error, () => { void refetch() }), [error, refetch]),
    fichas: grupo.data?.role === 'master' ? grupo.data.characters : [],
  }
}
