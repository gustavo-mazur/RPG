'use client'
import { useEffect, type ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { AvisoDeConexao, GavetaEmperrada } from '@rpg/ui/src/dossie'
import { ApiError } from '../../app/client'

type Props<T> = {
  consulta: UseQueryResult<T>
  /** "Procurando fichas…" */
  procurando: string
  /** Etiqueta da gaveta quando o servidor responde com erro. */
  falha: string
  /** Frase do cabo solto quando o aparelho está sem conexão. */
  semConexao: string
  children: (dados: T) => ReactNode
}
const semRede = (erro: unknown) => erro instanceof ApiError && erro.status === 0

/**
 * Carregando, sem conexão, erro ou o conteúdo, nesta ordem. O que já foi carregado continua na tela
 * se uma atualização falhar; quem avisa é a etiqueta da moldura.
 */
export function Consulta<T>({ consulta, procurando, falha, semConexao, children }: Props<T>) {
  const { data, error, isFetching, refetch } = consulta
  const caiu = semRede(error)
  useEffect(() => {
    if (!caiu) return
    const tentar = () => { void refetch() }
    window.addEventListener('online', tentar)
    return () => window.removeEventListener('online', tentar)
  }, [caiu, refetch])

  if (data !== undefined) return children(data)
  if (!error) return <div className="conta-estado"><p role="status" className="conta-procurando">{procurando}</p></div>
  return <div className="conta-estado">{caiu
    ? <AvisoDeConexao situacao={isFetching ? 'reconectando' : 'sem'} frase={semConexao} aoTentar={refetch} />
    : <><p role="alert" className="dv-oculto">{falha}</p><GavetaEmperrada mensagem={falha} ocupado={isFetching} aoTentar={refetch} /></>}
  </div>
}
