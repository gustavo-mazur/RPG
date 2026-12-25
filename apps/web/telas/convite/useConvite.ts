'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { SituacaoDaConvocacao } from '@rpg/ui/src/dossie'
import { ApiError } from '../../app/client'
import { useConta } from '../../app/_rotas/conta'
import { useIr } from '../../app/_rotas/Ir'
import { abrirConvite, aceitarConvite } from '../../rede/campanhas'
import { useAcao } from '../moldura'

/** Tempo de o canhoto sair e a carta descer, antes de a campanha abrir. */
const SAIDA = 900
const com = (erro: unknown, status: number) => erro instanceof ApiError && erro.status === status

/** Dados e ações do convite. `erro` é uma recusa do servidor que não fala do código, como tentativas demais. */
export function useConvite(codigo: string) {
  const conta = useConta()
  const ir = useIr()
  const { data, error, refetch } = useQuery({ queryKey: ['convite', conta.id, codigo], queryFn: () => abrirConvite(codigo) })
  const { fazer, ocupado, erro: recusa, limpar } = useAcao()
  /** O mestre trocou o código com o convite já aberto. */
  const [trocado, trocar] = useState(false)
  const [entrou, marcar] = useState(false)

  const situacao: SituacaoDaConvocacao | 'erro' =
    trocado || com(error, 404) ? 'invalido'
      : entrou ? 'entrou'
      : data ? data.role === 'master' ? 'mestre' : ocupado ? 'entrando' : 'pronta'
      : !error ? 'abrindo'
      : com(error, 0) ? 'falha' : 'erro'

  return {
    convite: data, situacao, erro: error,
    aviso: recusa ? { texto: recusa, aoFechar: limpar } : null,
    tentar: () => void refetch(),
    voltar: () => ir({ tela: 'campanhas' }),
    abrir: (id: string) => ir({ tela: 'campanha', id }),
    entrar: () => void fazer('Entrando na campanha…', async () => {
      try {
        const { id } = await aceitarConvite(codigo)
        marcar(true)
        await new Promise(pronto => setTimeout(pronto, SAIDA))
        return { tela: 'campanha', id }
      } catch (falha) {
        if (!com(falha, 404)) throw falha
        trocar(true)
      }
    }),
  }
}
