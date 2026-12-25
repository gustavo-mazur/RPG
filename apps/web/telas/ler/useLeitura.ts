'use client'
import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useIr } from '../../app/_rotas/Ir'
import { useSegredo } from '../../app/_rotas/Tela'
import { lerPeloLink } from '../../rede/leitura'
import { avisoDeAtraso, EM_DIA, semAcesso } from '../leitura/consulta'
import type { Motivo } from './LinkSemFicha'
import { useFotoDoLink } from './useFotoDoLink'

/**
 * A ficha do link. Ela se atualiza a cada 30 s com a aba visível e ao voltar para a aba, e para quando o link
 * deixa de valer. O segredo fica no `#` e sai do aparelho só no cabeçalho do pedido.
 */
export function useLeitura() {
  const segredo = useSegredo()
  const ir = useIr()
  const ficha = useQuery({ queryKey: ['leitura', segredo], queryFn: () => lerPeloLink(segredo!), enabled: !!segredo, ...EM_DIA })
  // Revogado com a ficha aberta: o que já foi lido também sai da tela.
  const semFicha: Motivo | null = segredo === '' ? 'incompleto' : semAcesso(ficha.error) ? 'revogado' : null
  const personagem = semFicha ? undefined : ficha.data
  const foto = useFotoDoLink(segredo, personagem?.profile?.portrait?.version)
  const { error, refetch } = ficha
  return {
    ficha, semFicha,
    lida: useMemo(() => personagem && { personagem, foto }, [personagem, foto]),
    aviso: useMemo(() => avisoDeAtraso(error, () => { void refetch() }), [error, refetch]),
    sair: () => ir({ tela: 'personagens' }),
  }
}
