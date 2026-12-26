'use client'
import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { DiceColor } from '@rpg/schemas'
import { ApiError, message } from '../../app/client'
import { useConta } from '../../app/_rotas/conta'
import { abrirDadosDoMestre, pintarDadosDoMestre, type DadosDaCampanha } from '../../rede/rolagens'
import { useConjunto } from '../rolagem/useConjunto'

/** O conjunto é do aparelho; a cor é da campanha, guardada no servidor. */
export function useCorDoMestre(campanha: string) {
  const conta = useConta(), consultas = useQueryClient(), { conjunto, aoTrocar } = useConjunto()
  const [falha, falhar] = useState('')
  const chave = useMemo(() => ['dados-do-mestre', conta.id, campanha], [conta.id, campanha])
  const { data } = useQuery({ queryKey: chave, queryFn: () => abrirDadosDoMestre(campanha), staleTime: 30_000, refetchOnWindowFocus: true })
  const dados = useMemo(() => ({
    conjunto, aoTrocar, cor: data?.color ?? null, usadas: data?.taken ?? [],
    aoPintar: data && ((cor: DiceColor) => {
      falhar('')
      consultas.setQueryData<DadosDaCampanha>(chave, d => d && { ...d, color: cor })
      // A consulta volta à cor anterior e risca a que foi tomada.
      pintarDadosDoMestre(campanha, cor).then(novo => consultas.setQueryData(chave, novo), e => {
        falhar(e instanceof ApiError && e.status === 409 ? 'Outra pessoa pegou essa cor antes. Escolha outra.' : 'A cor não mudou. ' + message(e))
        void consultas.invalidateQueries({ queryKey: chave })
      })
    }),
  }), [conjunto, aoTrocar, data, consultas, chave, campanha])
  return { dados, falha, limpar: () => falhar('') }
}
