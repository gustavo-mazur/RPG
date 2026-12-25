'use client'
import { useQuery } from '@tanstack/react-query'
import { ApiError, message } from '../../app/client'
import { useIr } from '../../app/_rotas/Ir'
import { useSegredo } from '../../app/_rotas/Tela'
import { lerPeloLink } from '../../rede/leitura'
import type { Motivo } from './LinkSemFicha'

/** Consulta pouco: o túnel gratuito limita os acessos do mês. */
const INTERVALO = 30_000
const revogado = (erro: unknown) => erro instanceof ApiError && erro.status === 404

/**
 * A ficha do link. Ela se atualiza a cada 30 s com a aba visível e ao voltar para a aba, e para quando o link
 * deixa de valer. O segredo fica no `#` e sai do aparelho só no cabeçalho do pedido.
 */
export function useLeitura() {
  const segredo = useSegredo()
  const ir = useIr()
  const ficha = useQuery({
    queryKey: ['leitura', segredo], queryFn: () => lerPeloLink(segredo!), enabled: !!segredo, staleTime: 5000,
    refetchInterval: consulta => revogado(consulta.state.error) ? false : INTERVALO,
    refetchOnWindowFocus: consulta => !revogado(consulta.state.error),
  })
  // Revogado com a ficha aberta: o que já foi lido também sai da tela.
  const semFicha: Motivo | null = segredo === '' ? 'incompleto' : revogado(ficha.error) ? 'revogado' : null
  const lida = semFicha ? undefined : ficha.data
  return {
    ficha, semFicha,
    titulo: lida ? lida.name.trim() || 'Personagem sem nome' : 'Leitura da ficha',
    resumo: lida && [`Nível ${lida.sheet.level}`],
    aviso: lida && ficha.error
      ? { texto: 'A ficha pode estar desatualizada. ' + message(ficha.error), aoTentar: () => { void ficha.refetch() } } : null,
    sair: () => ir({ tela: 'personagens' }),
  }
}
